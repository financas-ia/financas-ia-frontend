import { useEffect, useRef, useState } from "react";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import AssistantAvatar from "@/features/chatbot/components/AssistantAvatar";
import ChatBubble from "@/features/chatbot/components/ChatBubble";
import ChatComposer from "@/features/chatbot/components/ChatComposer";
import ChatSuggestions from "@/features/chatbot/components/ChatSuggestions";
import ChatTypingIndicator from "@/features/chatbot/components/ChatTypingIndicator";
import { useChat } from "@/features/chatbot/hooks/useChat";

export default function ChatbotPage() {
    const { messages, isSending, isEmpty, sendMessage, retryMessage, lastAssistantMessage } = useChat();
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
        <div className="mx-auto h-[calc(100dvh-3rem)] min-h-[480px] w-full max-w-3xl">
            <Card className="flex h-full flex-col overflow-hidden !p-0">
                <header className="flex shrink-0 items-center gap-3 border-b border-(--color-border) p-4">
                    <AssistantAvatar />
                    <div className="min-w-0 flex-1">
                        <h1 className="text-lg font-medium leading-tight text-(--color-dark)">Assistente financeiro</h1>
                        <p className="hidden text-xs text-(--color-muted) sm:block">Responde sobre seus lançamentos e orçamento</p>
                    </div>
                    <Badge variant="default">Beta</Badge>
                </header>

                <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
                    {isEmpty ? (
                        <div className="my-auto flex flex-col items-center gap-4 text-center">
                            <AssistantAvatar size="lg" />
                            <div>
                                <h2 className="text-xl font-medium text-(--color-dark)">Como posso ajudar?</h2>
                                <p className="text-sm text-(--color-muted)">
                                    Escolha uma pergunta ou escreva a sua.
                                </p>
                            </div>
                            <ChatSuggestions onSelect={handleSend} disabled={isSending} />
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

                <ChatComposer
                    value={draft}
                    onChange={setDraft}
                    onSend={() => handleSend(draft)}
                    disabled={isSending}
                />
            </Card>
        </div>
    );
}
