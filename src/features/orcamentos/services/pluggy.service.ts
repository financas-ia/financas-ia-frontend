import { isAxiosError } from "axios";
import { api } from "@/services/api";

/** O backend importa contas e lançamentos antes de responder, o que passa do limite padrão. */
const IMPORT_TIMEOUT_MS = 120_000;

/** Tempo esgotado (no navegador ou no gateway): o servidor pode ainda estar importando. */
export function isImportStillRunning(error: unknown): boolean {
    if (!isAxiosError(error)) return false;
    return error.code === "ECONNABORTED" || error.code === "ETIMEDOUT" || error.response?.status === 504;
}

/** Resposta de `GET /pluggy/connect-token`, conforme `ConnectTokenResponse` do SDK da Pluggy. */
interface ConnectTokenResponseDTO {
    accessToken: string;
}

export const pluggyService = {
    /** Busca o token de curta duração usado para abrir o widget Pluggy Connect. */
    getConnectToken: async (): Promise<string> => {
        const response = await api.get<ConnectTokenResponseDTO>("/pluggy/connect-token");
        const token = response.data?.accessToken;
        if (typeof token !== "string" || token.length === 0) {
            throw new Error("Resposta inválida ao buscar o connect token da Pluggy.");
        }
        return token;
    },

    /** Confirma, no backend, o item criado pelo widget após uma conexão bem-sucedida. */
    saveItem: async (itemId: string): Promise<void> => {
        await api.post("/pluggy/save-item", { itemId }, { timeout: IMPORT_TIMEOUT_MS });
    },
};
