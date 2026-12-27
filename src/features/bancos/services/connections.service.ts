import { api } from "@/services/api";

/** Conexão bancária, conforme `ItemResponseDTO` do backend. */
export interface Connection {
    id: string;
    status: string | null;
    institutionName: string | null;
    institutionImageUrl: string | null;
    lastSyncedAt: string | null;
}

/** Dados para a janela da Pluggy abrir em modo de atualização. */
export interface ReconnectToken {
    accessToken: string;
    pluggyItemId: string;
}

/** A sincronização consulta o banco e importa lançamentos antes de responder. */
const SYNC_TIMEOUT_MS = 120_000;

export const connectionsService = {
    list: async (): Promise<Connection[]> => {
        const response = await api.get<{ content: Connection[] }>("/pluggy/items", { params: { size: 100 } });
        return response.data?.content ?? [];
    },

    sync: async (id: string): Promise<void> => {
        await api.post(`/pluggy/items/${id}/sync`, undefined, { timeout: SYNC_TIMEOUT_MS });
    },

    reconnect: async (id: string): Promise<ReconnectToken> => {
        const response = await api.post<ReconnectToken>(`/pluggy/items/${id}/reconnect`);
        const { accessToken, pluggyItemId } = response.data ?? {};
        // Sem o identificador, a janela criaria uma conexão nova em vez de atualizar esta.
        if (!accessToken || !pluggyItemId) throw new Error("Resposta inválida ao pedir a reconexão.");
        return { accessToken, pluggyItemId };
    },

    /** Para a sincronização; o histórico é mantido. */
    disconnect: async (id: string): Promise<void> => {
        await api.delete(`/pluggy/items/${id}`);
    },
};
