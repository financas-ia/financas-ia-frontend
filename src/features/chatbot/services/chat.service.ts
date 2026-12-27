// Serviço do Assistente Financeiro (RF-09).
//
// Integra com o endpoint real do backend: `POST /ia/chat` recebe a mensagem
// do usuário e devolve a resposta do assistente. A conversa é sempre a do
// usuário autenticado no token (não há conceito de sessão no contrato), então
// não é necessário enviar nenhum identificador de conversa.
import axios from "axios";
import { api } from "@/services/api";

interface ChatReplyResponse {
    reply: string;
}

function getChatErrorMessage(error: unknown): string {
    if (axios.isAxiosError<{ message?: string }>(error)) {
        const status = error.response?.status;

        if (status === 429) {
            return "Você enviou muitas mensagens, aguarde um momento antes de tentar novamente.";
        }

        if (status === 503) {
            return "Assistente indisponível no momento, tente novamente em instantes.";
        }

        return error.response?.data?.message ?? "Falha ao enviar mensagem para o assistente.";
    }

    return "Falha ao enviar mensagem para o assistente.";
}

export const chatService = {
    /** Apaga a memória de conversa do assistente no servidor. */
    clearHistory: async (): Promise<void> => {
        await api.delete("/ia/chat");
    },

    /** Envia a mensagem do usuário para o assistente e devolve o texto da resposta. */
    sendMessage: async (text: string): Promise<string> => {
        try {
            const response = await api.post<ChatReplyResponse>("/ia/chat", { message: text });
            return response.data.reply;
        } catch (error) {
            throw new Error(getChatErrorMessage(error), { cause: error });
        }
    },
};
