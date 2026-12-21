import { api } from "@/services/api";

/** Resposta de `GET /pluggy/connect-token`, conforme `ConnectTokenResponse` do SDK da Pluggy. */
interface ConnectTokenResponseDTO {
    accessToken: string;
}

export const pluggyService = {
    /** Busca o token de curta duração usado para abrir o widget Pluggy Connect. */
    getConnectToken: async (): Promise<string> => {
        const response = await api.get<ConnectTokenResponseDTO>("/pluggy/connect-token");
        return response.data.accessToken;
    },

    /** Confirma, no backend, o item criado pelo widget após uma conexão bem-sucedida. */
    saveItem: async (itemId: string): Promise<void> => {
        await api.post("/pluggy/save-item", { itemId });
    },
};
