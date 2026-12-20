import { api } from "@/services/api";
import type { AccountResponseDTO, Page } from "@/features/orcamentos/types/account";

// Tamanho de página alto o suficiente para trazer todas as contas conectadas
// de um usuário em uma única chamada; o fluxo atual não pagina a listagem.
const PAGE_SIZE = 50;

export const accountService = {
    list: async (): Promise<AccountResponseDTO[]> => {
        const response = await api.get<Page<AccountResponseDTO>>("/account", {
            params: { page: 0, size: PAGE_SIZE },
        });
        return response.data?.content ?? [];
    },
};
