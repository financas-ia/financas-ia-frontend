// Serviço do Painel Admin.
//
// `getUsers` consome `GET /users` (restrito a ADMIN), que devolve uma
// `Page<UserResponseDTO>` do Spring Data (`content`, `totalElements`, ...).
// Aplicamos um guard defensivo (`response.data?.content ?? []`) porque já
// identificamos nesta mesma sessão de trabalho um bug onde uma resposta HTTP
// inesperada (ex.: HTML de um proxy/erro, em vez de JSON) fazia
// `response.data.content` virar `undefined` e quebrar a tela.
//
// `getStats` consome `GET /admin/stats` (issue #133) e `toggleUserStatus`
// consome `PATCH /users/{id}/status` (issue #134), ambos reais.
//
// O contrato real de `GET /users` ainda não expõe:
//   - Busca combinada "nome ou e-mail" num único termo — `name` e `email` já
//     aceitam substring, case-insensitive (issue #135), mas são filtros
//     independentes combinados com AND, não uma busca OR por um termo em
//     qualquer um dos dois campos (que é o que esta tela oferece numa única
//     caixa "Nome ou e-mail"). Sem um endpoint que faça essa busca combinada,
//     a busca desta tela continua sendo feita no cliente, sobre o lote
//     retornado por `getUsers`.
import { api } from "@/services/api";
import type { AdminStats, AdminUser, UserResponseDTO, UserStatus } from "@/features/admin/types/admin";

interface UsersPageResponse {
    content?: UserResponseDTO[];
    totalElements?: number;
}

export interface GetUsersResult {
    users: AdminUser[];
    total: number;
}

/** Máximo aceito pelo backend por página; todas são percorridas para a busca local
 * cobrir a base inteira. Numa base grande, o ideal é o backend expor a busca
 * combinada "nome ou e-mail". */
const USERS_PAGE_SIZE = 100;

export const adminService = {
    getUsers: async (): Promise<GetUsersResult> => {
        const content: UserResponseDTO[] = [];
        let total: number;
        for (let page = 0; ; page += 1) {
            const response = await api.get<UsersPageResponse>("/users", {
                params: { page, size: USERS_PAGE_SIZE },
            });
            const batch = response.data?.content ?? [];
            content.push(...batch);
            total = response.data?.totalElements ?? content.length;
            if (batch.length === 0 || content.length >= total) break;
        }

        const users: AdminUser[] = content.map((user) => ({
            ...user,
            active: user.status === "ACTIVE",
        }));

        return { users, total };
    },

    getStats: async (): Promise<AdminStats> => {
        const response = await api.get<AdminStats>("/admin/stats");
        return response.data;
    },

    toggleUserStatus: async (userId: string, nextActive: boolean): Promise<void> => {
        const status: UserStatus = nextActive ? "ACTIVE" : "BLOCKED";
        await api.patch(`/users/${userId}/status`, { status });
    },
};
