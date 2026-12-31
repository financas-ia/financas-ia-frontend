import { api } from "@/services/api";
import type { ChatReply } from "@/features/chatbot/types/chat";
import type { HistoryPoint, MarketType } from "@/features/investimentos/services/market.service";
import { getInvestmentErrorMessage } from "@/features/investimentos/utils/investmentError";

/** A resposta vem de um serviço externo e pode passar do tempo padrão. */
const REPLY_TIMEOUT_MS = 60_000;

/** Resumo dos fechamentos; sem status READY, os números vêm nulos. */
export interface CitedHistory {
    status: "READY" | "PENDING" | "UNAVAILABLE";
    periodChange: number | null;
    monthChange: number | null;
    min: HistoryPoint | null;
    max: HistoryPoint | null;
    outdated: boolean;
}

/** Dados de um ativo citado na pergunta, calculados pelo servidor. */
export interface CitedAsset {
    code: string;
    name: string;
    type: MarketType;
    sector: string | null;
    price: number | null;
    changePercent: number | null;
    consultedAt: string | null;
    priceOutdated: boolean;
    source: string;
    history: CitedHistory | null;
}

export const investmentService = {
    /** Conversa separada da de `/ia/chat`; o servidor identifica o usuário pelo token. */
    sendMessage: async (text: string): Promise<ChatReply> => {
        try {
            const response = await api.post<Pick<ChatReply, "reply" | "assets">>(
                "/ia/investments/chat",
                { message: text },
                { timeout: REPLY_TIMEOUT_MS },
            );
            return response.data;
        } catch (error) {
            throw new Error(getInvestmentErrorMessage(error), { cause: error });
        }
    },

    clearHistory: async (): Promise<void> => {
        await api.delete("/ia/investments/chat");
    },
};
