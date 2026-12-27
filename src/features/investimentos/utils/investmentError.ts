import axios from "axios";

export function getInvestmentErrorMessage(error: unknown): string {
    const response = axios.isAxiosError<{ message?: string }>(error) ? error.response : undefined;
    if (response?.status === 429) {
        const minutes = Math.ceil(Number(response.headers?.["retry-after"]) / 60);
        return minutes > 0
            ? `Limite de mensagens atingido. Tente novamente em ${minutes} min.`
            : "Limite de mensagens atingido. Tente novamente mais tarde.";
    }
    if (response?.status === 404) return "A conversa sobre investimentos ainda não está disponível.";
    if (response?.status === 503) return "O serviço está indisponível no momento. Tente novamente em instantes.";
    return response?.data?.message ?? "Não foi possível enviar a mensagem. Tente novamente.";
}
