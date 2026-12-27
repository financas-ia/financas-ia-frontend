import { isAxiosError } from "axios";
import { api } from "@/services/api";
import { toInstitutions, type Institution } from "@/features/orcamentos/utils/institutions";

/** O backend importa contas e lançamentos antes de responder, o que passa do limite padrão. */
const IMPORT_TIMEOUT_MS = 120_000;

/** Tempo esgotado (no navegador ou no gateway): o servidor pode ainda estar importando. */
export function isImportStillRunning(error: unknown): boolean {
    if (!isAxiosError(error)) return false;
    return error.code === "ECONNABORTED" || error.code === "ETIMEDOUT" || error.response?.status === 504;
}

const CONNECTORS_URL = "https://api.pluggy.ai/connectors";
const CONNECTORS_TIMEOUT_MS = 10_000;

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

    /**
     * Bancos disponíveis, direto na Pluggy com o token de conexão. Usa `fetch`
     * para não enviar o token de sessão do sistema a um terceiro.
     */
    listInstitutions: async (connectToken: string, includeSandbox: boolean): Promise<Institution[]> => {
        const params = new URLSearchParams({ countries: "BR", sandbox: String(includeSandbox) });
        params.append("types", "PERSONAL_BANK");
        params.append("types", "BUSINESS_BANK");
        const response = await fetch(`${CONNECTORS_URL}?${params}`, {
            headers: { "X-API-KEY": connectToken },
            signal: AbortSignal.timeout(CONNECTORS_TIMEOUT_MS),
        });
        if (!response.ok) throw new Error(`Lista de bancos indisponível (${response.status}).`);
        const body = await response.json();
        return toInstitutions(body?.results ?? []);
    },

    /** Confirma, no backend, o item criado pelo widget após uma conexão bem-sucedida. */
    saveItem: async (itemId: string): Promise<void> => {
        await api.post("/pluggy/save-item", { itemId }, { timeout: IMPORT_TIMEOUT_MS });
    },
};
