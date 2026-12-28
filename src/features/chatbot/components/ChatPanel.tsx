import { useEffect, useRef, useState, type ReactNode } from "react";
import Card from "@/components/ui/Card";
import AssistantAvatar from "@/features/chatbot/components/AssistantAvatar";
import ChatBubble from "@/features/chatbot/components/ChatBubble";
import ChatComposer from "@/features/chatbot/components/ChatComposer";
import ChatSuggestions, { type ChatSuggestion } from "@/features/chatbot/components/ChatSuggestions";
import ChatTypingIndicator from "@/features/chatbot/components/ChatTypingIndicator";
import type { useChat } from "@/features/chatbot/hooks/useChat";

interface ChatPanelProps {
    chat: ReturnType<typeof useChat>;
    title: string;
    subtitle: string;
    /** Convite exibido antes da primeira mensagem. */
    emptyText: string;
    suggestions: readonly ChatSuggestion[];
    /** Selo ou ação à direita do cabeçalho. */
    action?: ReactNode;
    placeholder?: string;
    /** Dentro de um módulo com título próprio: ocupa o espaço que sobra e usa `h2`. */
    embedded?: boolean;
}

/** Conversa: cabeçalho, mensagens e campo de envio. */
export default function ChatPanel({ chat, title, subtitle, emptyText, suggestions, action, placeholder, embedded = false }: ChatPanelProps) {
    const Heading = embedded ? "h2" : "h1";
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
        <div className={embedded ? "h-full w-full" : "mx-auto h-[calc(100dvh-2rem-var(--bottom-nav))] min-h-[360px] md:h-[calc(100dvh-3rem)] md:min-h-[480px] w-full max-w-3xl"}>
            <Card className="flex h-full flex-col overflow-hidden !p-0">
                <header className="flex shrink-0 flex-wrap items-center gap-3 border-b border-(--color-border) p-4">
                    <AssistantAvatar />
                    <div className="min-w-24 flex-1">
                        <Heading className="text-lg font-medium leading-tight text-(--color-dark)">{title}</Heading>
                        <p className="hidden text-xs text-(--color-muted) sm:block">{subtitle}</p>
                    </div>
                    {action}
                </header>

                <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
                    {isEmpty ? (
                        <div className="my-auto flex flex-col items-center gap-4 text-center">
                            <AssistantAvatar size="lg" />
                            <div>
                                <h2 className="text-xl font-medium text-(--color-dark)">Como posso ajudar?</h2>
                                <p className="text-sm text-(--color-muted)">{emptyText}</p>
                            </div>
                            <ChatSuggestions suggestions={suggestions} onSelect={handleSend} disabled={isSending} />
                        </div>
                    ) : (
                        <>
                            {messages.map((message) => (
                                <ChatBubble key={message.id} message={message} onRetry={retryMessage} />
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
            </Card>
        </div>
    );
}
