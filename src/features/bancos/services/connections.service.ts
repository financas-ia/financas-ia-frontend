import { api } from "@/services/api";

/** Conexão bancária, conforme `ItemResponseDTO` do backend. */
export interface Connection {
    id: string;
    status: string | null;
    institutionName: string | null;
    institutionImageUrl: string | null;
    lastSyncedAt: string | null;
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

    /** Para a sincronização; o histórico é mantido. */
    disconnect: async (id: string): Promise<void> => {
        await api.delete(`/pluggy/items/${id}`);
    },
};
