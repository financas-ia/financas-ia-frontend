// Serviço do Painel Admin.
//
// `getUsers` é real: consome `GET /users` (restrito a ADMIN), que devolve uma
// `Page<UserResponseDTO>` do Spring Data (`content`, `totalElements`, ...).
// Aplicamos um guard defensivo (`response.data?.content ?? []`) porque já
// identificamos nesta mesma sessão de trabalho um bug onde uma resposta HTTP
// inesperada (ex.: HTML de um proxy/erro, em vez de JSON) fazia
// `response.data.content` virar `undefined` e quebrar a tela.
//
// O contrato real de `GET /users` não expõe:
//   1. Busca combinada "nome ou e-mail" num único termo — `name` e `email` já
//      aceitam substring, case-insensitive (issue #135), mas são filtros
//      independentes combinados com AND, não uma busca OR por um termo em
//      qualquer um dos dois campos (que é o que esta tela oferece numa única
//      caixa "Nome ou e-mail"). Sem um endpoint que faça essa busca combinada,
//      a busca desta tela continua sendo feita no cliente, sobre o lote
//      retornado por `getUsers`.
//   2. Estatísticas agregadas (usuários ativos, volume movimentado) e um
//      campo/endpoint de bloqueio e ativação de usuário.
// `getStats` (parcialmente) e `toggleUserStatus` são mocks temporários com a
// mesma assinatura que será usada quando o backend expuser esses contratos —
// mesmo padrão já adotado em `src/features/transacoes/services/transaction.service.ts`.
import { api } from "@/services/api";
import type { AdminStats, AdminUser, UserResponseDTO } from "@/features/admin/types/admin";

const NETWORK_DELAY_MS = 400;

function delay<T>(value: T): Promise<T> {
    return new Promise((resolve) => setTimeout(() => resolve(value), NETWORK_DELAY_MS));
}

/**
 * Mock em memória de quais usuários estão bloqueados nesta sessão do navegador
 * (o backend não tem esse campo). Reinicia a cada reload da página.
 */
const blockedUserIds = new Set<string>();

interface UsersPageResponse {
    content?: UserResponseDTO[];
    totalElements?: number;
}

export interface GetUsersResult {
    users: AdminUser[];
    total: number;
}

/** Tamanho de página grande o suficiente para trazer a base inteira de usuários
 * numa única chamada, viabilizando a busca/paginação client-side descrita acima.
 * Para uma base de usuários maior que isso, o ideal é o backend expor busca por
 * nome/e-mail (substring) real e paginação de fato usada pelo front. */
const USERS_FETCH_SIZE = 1000;

export const adminService = {
    getUsers: async (): Promise<GetUsersResult> => {
        const response = await api.get<UsersPageResponse>("/users", {
            params: { page: 0, size: USERS_FETCH_SIZE },
        });

        const content = response.data?.content ?? [];
        const total = response.data?.totalElements ?? content.length;

        const users: AdminUser[] = content.map((user) => ({
            ...user,
            active: !blockedUserIds.has(user.id),
        }));

        return { users, total };
    },

    /** MOCK — não há endpoint de estatísticas agregadas no backend ainda. */
    getStats: (): Promise<Pick<AdminStats, "activeUsersLast30Days" | "movedVolume">> =>
        delay({ activeUsersLast30Days: 128, movedVolume: 284650.75 }),

    /** MOCK — não há endpoint de bloqueio/ativação de usuário no backend ainda. */
    toggleUserStatus: async (userId: string, nextActive: boolean): Promise<void> => {
        if (nextActive) {
            blockedUserIds.delete(userId);
        } else {
            blockedUserIds.add(userId);
        }
        await delay(undefined);
    },
};
