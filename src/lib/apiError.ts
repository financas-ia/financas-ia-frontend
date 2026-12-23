import axios from "axios";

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
