/** Papel de quem enviou a mensagem na conversa do chatbot. */
export type ChatRole = "user" | "assistant";

/**
 * Status de entrega de uma mensagem do usuário.
 * Mensagens do assistente nascem sempre como "sent" (só existem depois de
 * resolvida a resposta do backend).
 */
export type ChatMessageStatus = "pending" | "sent" | "error";

import type { CitedAsset } from "@/features/investimentos/services/investment.service";

/** Atalho que o servidor manda junto da resposta; tipos desconhecidos são ignorados. */
export interface ChatAction {
    type: string;
    /** Lançamentos em "Outros" disponíveis para revisão. */
    count: number;
}

export interface ChatReply {
    reply: string;
    action?: ChatAction;
    /** Só no chat de investimentos, quando a pergunta cita ativos do catálogo. */
    assets?: CitedAsset[];
}

/** Mensagem exibida na conversa do Assistente Financeiro (RF-09). */
export interface ChatMessage {
    id: string;
    role: ChatRole;
    content: string;
    /** ISO string do momento de criação/resposta da mensagem. */
    timestamp: string;
    status: ChatMessageStatus;
    action?: ChatAction;
    assets?: CitedAsset[];
}
