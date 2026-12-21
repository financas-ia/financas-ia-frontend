import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import ChatBubble from "@/features/chatbot/components/ChatBubble";
import ChatTypingIndicator from "@/features/chatbot/components/ChatTypingIndicator";
import ChatSuggestions from "@/features/chatbot/components/ChatSuggestions";
import { useChat } from "@/features/chatbot/hooks/useChat";

export default function ChatbotPage() {
    const { messages, isSending, isEmpty, sendMessage, retryMessage, lastAssistantMessage } = useChat();
    const [draft, setDraft] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const INPUT_ID = "chat-message-input";

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, [messages, isSending]);

    const handleSend = (text: string) => {
        if (!text.trim() || isSending) return;
        sendMessage(text);
        setDraft("");
        document.getElementById(INPUT_ID)?.focus();
    };

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        handleSend(draft);
    };

    return (
        <div className="h-[calc(100vh-7rem)] min-h-[500px] max-w-3xl mx-auto w-full">
            <Card className="flex flex-col h-full p-0 overflow-hidden">
                <header className="flex items-center gap-2 p-4 border-b border-(--color-dark)/10 shrink-0">
                    <h1 className="text-lg font-medium text-(--color-dark)">Assistente Financeiro</h1>
                    <Badge variant="default">Beta</Badge>
                </header>

                <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
                    {isEmpty ? (
                        <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                            <MessageCircle className="w-10 h-10 text-(--color-muted)" aria-hidden="true" />
                            <p className="text-sm text-(--color-muted) max-w-sm">
                                Pergunte sobre seus gastos ou peça dicas financeiras
                            </p>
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

                <form
                    onSubmit={handleSubmit}
                    className="sticky bottom-0 bg-(--color-surface) border-t border-(--color-dark)/10 p-3 flex items-end gap-2 shrink-0"
                >
                    <Input
                        id={INPUT_ID}
                        label="Mensagem"
                        aria-label="Digite sua mensagem"
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        onFocus={(event) => event.currentTarget.scrollIntoView({ behavior: "smooth", block: "center" })}
                        placeholder="Digite sua mensagem..."
                        autoComplete="off"
                        wrapperClassName="flex-1 max-w-none"
                        disabled={isSending}
                    />
                    <Button type="submit" variant="primary" aria-label="Enviar mensagem" disabled={isSending || !draft.trim()}>
                        <Send className="w-5 h-5" aria-hidden="true" />
                    </Button>
                </form>
            </Card>
        </div>
    );
}
