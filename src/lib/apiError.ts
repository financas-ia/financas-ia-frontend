import axios from "axios";

/** Mensagem exata do 403 de login para uma conta com o e-mail ainda não confirmado. */
export const EMAIL_NOT_VERIFIED_MESSAGE = "Email not verified";

/**
 * Extrai a mensagem de erro de uma resposta da API.
 *
 * O backend às vezes responde em inglês (ex. "CPF already used", "Email
 * already used") para erros que antes não tínhamos mapeado — mostrar esse
 * texto cru quebraria a consistência de um app inteiramente em português.
 * Por isso, só usamos a mensagem do backend quando ela aparece em
 * `knownMessages` (traduzida para o caso específico do chamador); qualquer
 * mensagem não mapeada cai no `fallback` genérico.
 */
export function getApiErrorMessage(
    error: unknown,
    fallback: string,
    knownMessages: Record<string, string> = {}
): string {
    if (axios.isAxiosError<{ message?: string }>(error)) {
        const backendMessage = error.response?.data?.message;
        if (backendMessage && backendMessage in knownMessages) {
            return knownMessages[backendMessage];
        }
    }
    return fallback;
}

/**
 * Mensagem para um 429 (limite de tentativas excedido), lendo o cabeçalho
 * `Retry-After` (em segundos) que o backend expõe nesses endpoints. Retorna
 * `null` quando o erro não é um 429, para o chamador cair no tratamento
 * normal de `getApiErrorMessage`.
 */
export function getTooManyAttemptsMessage(error: unknown): string | null {
    if (!axios.isAxiosError(error) || error.response?.status !== 429) return null;

    const retryAfterSeconds = Number(error.response.headers?.["retry-after"]);
    if (Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0) {
        const minutes = Math.ceil(retryAfterSeconds / 60);
        return minutes <= 1
            ? "Muitas tentativas. Tente novamente em 1 minuto."
            : `Muitas tentativas. Tente novamente em ${minutes} minutos.`;
    }
    return "Muitas tentativas. Tente novamente mais tarde.";
}

/** Erro de login que não é de limite nem de e-mail não confirmado. */
export function getLoginErrorMessage(error: unknown): string {
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;
    if (axios.isAxiosError(error) && (status === undefined || status >= 500)) {
        return "Servidor indisponível no momento. Tente novamente em instantes.";
    }
    return getApiErrorMessage(error, "E-mail ou senha incorretos");
}
