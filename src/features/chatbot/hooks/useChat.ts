import { useCallback, useState } from "react";
import { chatService } from "@/features/chatbot/services/chat.service";
import type { ChatMessage } from "@/features/chatbot/types/chat";

/**
 * Estado e ações da conversa com o Assistente Financeiro (RF-09).
 *
 * O `sessionId` é gerado uma única vez por montagem do hook e não é
 * persistido entre reloads — isso já simula o isolamento de contexto por
 * sessão exigido pelo requisito, sem depender de nenhum backend.
 */
export function useChat() {
    const [sessionId] = useState<string>(() => crypto.randomUUID());
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isSending, setIsSending] = useState(false);

    const requestAssistantReply = useCallback(
        async (userMessageId: string, text: string) => {
            setIsSending(true);
            try {
                const reply = await chatService.sendMessage(sessionId, text);
                setMessages((prev) => [
                    ...prev.map((message) =>
                        message.id === userMessageId ? { ...message, status: "sent" as const } : message
                    ),
                    reply,
                ]);
            } catch {
                setMessages((prev) =>
                    prev.map((message) =>
                        message.id === userMessageId ? { ...message, status: "error" as const } : message
                    )
                );
            } finally {
                setIsSending(false);
            }
        },
        [sessionId]
    );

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

    const lastAssistantMessage = [...messages].reverse().find((message) => message.role === "assistant") ?? null;

    return {
        sessionId,
        messages,
        isSending,
        isEmpty: messages.length === 0,
        sendMessage,
        retryMessage,
        lastAssistantMessage,
    };
}
