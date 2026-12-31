import { useCallback, useState } from "react";
import { notifyError } from "@/lib/notify";
import { chatService } from "@/features/chatbot/services/chat.service";
import type { ChatMessage, ChatReply } from "@/features/chatbot/types/chat";

/**
 * Estado e ações de uma conversa (RF-09); `send` define com qual serviço se fala.
 *
 * A conversa é sempre a do usuário autenticado no token: o backend isola o
 * histórico no servidor, então o hook não precisa gerar nem controlar
 * nenhum identificador de sessão.
 */
export function useChat(send: (text: string) => Promise<string | ChatReply> = chatService.sendMessage) {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isSending, setIsSending] = useState(false);

    const requestAssistantReply = useCallback(async (userMessageId: string, text: string) => {
        setIsSending(true);
        try {
            const answer = await send(text);
            const { reply: content, action, assets }: ChatReply = typeof answer === "string" ? { reply: answer } : answer;
            const reply: ChatMessage = {
                id: crypto.randomUUID(),
                role: "assistant",
                content,
                action,
                assets,
                timestamp: new Date().toISOString(),
                status: "sent",
            };

            setMessages((prev) => [
                ...prev.map((message) =>
                    message.id === userMessageId ? { ...message, status: "sent" as const } : message
                ),
                reply,
            ]);
        } catch (error) {
            notifyError(error instanceof Error ? error.message : "Falha ao enviar mensagem para o assistente.");
            setMessages((prev) =>
                prev.map((message) =>
                    message.id === userMessageId ? { ...message, status: "error" as const } : message
                )
            );
        } finally {
            setIsSending(false);
        }
    }, [send]);

    const sendMessage = useCallback(
        (text: string) => {
            const trimmed = text.trim();
            if (!trimmed || isSending) return;

            const userMessage: ChatMessage = {
                id: crypto.randomUUID(),
                role: "user",
                content: trimmed,
                timestamp: new Date().toISOString(),
                status: "pending",
            };

            setMessages((prev) => [...prev, userMessage]);
            void requestAssistantReply(userMessage.id, trimmed);
        },
        [isSending, requestAssistantReply]
    );

    const retryMessage = useCallback(
        (messageId: string) => {
            const message = messages.find((item) => item.id === messageId);
            if (!message || message.role !== "user" || isSending) return;

            setMessages((prev) =>
                prev.map((item) => (item.id === messageId ? { ...item, status: "pending" as const } : item))
            );
            void requestAssistantReply(messageId, message.content);
        },
        [messages, isSending, requestAssistantReply]
    );

    /** Limpa a conversa exibida. */
    const reset = useCallback(() => setMessages([]), []);

    const lastAssistantMessage = [...messages].reverse().find((message) => message.role === "assistant") ?? null;

    return {
        messages,
        isSending,
        isEmpty: messages.length === 0,
        sendMessage,
        retryMessage,
        reset,
        lastAssistantMessage,
    };
}
