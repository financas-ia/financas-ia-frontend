import axios from "axios";

/** Extrai a mensagem de erro de uma resposta da API, com fallback para um texto padrão. */
export function getApiErrorMessage(error: unknown, fallback: string): string {
    if (axios.isAxiosError<{ message?: string }>(error)) {
        return error.response?.data?.message ?? fallback;
    }
    return fallback;
}
