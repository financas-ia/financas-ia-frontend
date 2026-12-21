/** Papel de quem enviou a mensagem na conversa do chatbot. */
export type ChatRole = "user" | "assistant";

/**
 * Status de entrega de uma mensagem do usuário.
 * Mensagens do assistente nascem sempre como "sent" (só existem depois de
 * resolvida a resposta mockada/real).
 */
export type ChatMessageStatus = "pending" | "sent" | "error";

/** Mensagem exibida na conversa do Assistente Financeiro (RF-09). */
export interface ChatMessage {
    id: string;
    role: ChatRole;
    content: string;
    /** ISO string do momento de criação/resposta da mensagem. */
    timestamp: string;
    status: ChatMessageStatus;
}
