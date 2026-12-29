import { useEffect, useRef, useState } from "react";
import AssistantAvatar from "@/features/chatbot/components/AssistantAvatar";
import ChatBubble from "@/features/chatbot/components/ChatBubble";
import ChatComposer from "@/features/chatbot/components/ChatComposer";
import ChatSuggestions, { type ChatSuggestion } from "@/features/chatbot/components/ChatSuggestions";
import ChatTypingIndicator from "@/features/chatbot/components/ChatTypingIndicator";
import type { useChat } from "@/features/chatbot/hooks/useChat";

interface ChatPanelProps {
    chat: ReturnType<typeof useChat>;
    /** Convite exibido antes da primeira mensagem. */
    emptyText: string;
    suggestions: readonly ChatSuggestion[];
    placeholder?: string;
    onNavigate?: () => void;
}

/** Conversa: mensagens e campo de envio; ocupa o espaço que sobra no painel. */
export default function ChatPanel({ chat, emptyText, suggestions, placeholder, onNavigate }: ChatPanelProps) {
    const { messages, isSending, isEmpty, sendMessage, retryMessage, lastAssistantMessage } = chat;
    const [draft, setDraft] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, [messages, isSending]);

    const handleSend = (text: string) => {
        if (!text.trim() || isSending) return;
        sendMessage(text);
        setDraft("");
    };

    return (
        <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-4">
                {isEmpty ? (
                    <div className="my-auto flex flex-col items-center gap-4 text-center">
                        <AssistantAvatar size="lg" />
                        <div>
                            <h3 className="text-xl font-medium text-(--color-dark)">Como posso ajudar?</h3>
                            <p className="text-sm text-(--color-muted)">{emptyText}</p>
                        </div>
                        <ChatSuggestions suggestions={suggestions} onSelect={handleSend} disabled={isSending} />
                    </div>
                ) : (
                    <>
                        {messages.map((message) => (
                            <ChatBubble key={message.id} message={message} onRetry={retryMessage} onNavigate={onNavigate} />
                        ))}
                        {isSending && <ChatTypingIndicator />}
                        <div ref={messagesEndRef} />
                    </>
                )}
            </div>

            <span aria-live="polite" className="sr-only">
                {lastAssistantMessage?.content}
            </span>

            <ChatComposer value={draft} onChange={setDraft} onSend={() => handleSend(draft)} disabled={isSending} placeholder={placeholder} />
        </div>
    );
}
