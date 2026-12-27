import { api } from "@/services/api";
import { getInvestmentErrorMessage } from "@/features/investimentos/utils/investmentError";

/** A resposta vem de um serviço externo e pode passar do tempo padrão. */
const REPLY_TIMEOUT_MS = 60_000;

export const investmentService = {
    /** Conversa separada da de `/ia/chat`; o servidor identifica o usuário pelo token. */
    sendMessage: async (text: string): Promise<string> => {
        try {
            const response = await api.post<{ reply: string }>(
                "/ia/investments/chat",
                { message: text },
                { timeout: REPLY_TIMEOUT_MS },
            );
            return response.data.reply;
        } catch (error) {
            throw new Error(getInvestmentErrorMessage(error), { cause: error });
        }
    },

    clearHistory: async (): Promise<void> => {
        await api.delete("/ia/investments/chat");
    },
};
