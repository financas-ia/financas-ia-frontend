import { CircleAlert, RotateCw } from "lucide-react";
import AssistantAvatar from "@/features/chatbot/components/AssistantAvatar";
import ReplyText from "@/features/chatbot/components/ReplyText";
import type { ChatMessage } from "@/features/chatbot/types/chat";

interface ChatBubbleProps {
    message: ChatMessage;
    onRetry?: (messageId: string) => void;
}

function formatTimestamp(timestamp: string): string {
    return new Date(timestamp).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

export default function ChatBubble({ message, onRetry }: ChatBubbleProps) {
    const { role, content, timestamp, status, id } = message;
    const isUser = role === "user";
    const hasError = status === "error";
    const isPending = status === "pending";

    return (
        <div className={`animate-rise flex gap-2 ${isUser ? "justify-end" : "justify-start"}`}>
            {!isUser && <AssistantAvatar />}
            <div className={`flex min-w-0 max-w-[85%] flex-col gap-1 md:max-w-[75%] ${isUser ? "items-end" : "items-start"}`}>
                <div
                    className={`rounded-(--radius-lg) px-4 py-3 text-sm ${
                        isUser
                            ? "rounded-br-[4px] bg-(--color-primary) text-(--color-on-primary)"
                            : "rounded-tl-[4px] bg-(--color-surface-sunken) text-(--color-dark)"
                    } ${isPending ? "opacity-70" : ""}`}
                >
                    {isUser ? <p className="whitespace-pre-wrap break-words">{content}</p> : <ReplyText content={content} />}
                </div>
                {hasError ? (
                    <p role="alert" className="flex flex-wrap items-center justify-end gap-2 text-xs text-(--color-danger-text)">
                        <span className="flex items-center gap-1">
                            <CircleAlert className="w-3.5 h-3.5" aria-hidden="true" />
                            Não enviada
                        </span>
                        <button
                            type="button"
                            onClick={() => onRetry?.(id)}
                            className="flex items-center gap-1 font-semibold underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary)"
                        >
                            <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                            Tentar novamente
                        </button>
                    </p>
                ) : (
                    <span className="text-xs text-(--color-muted)">{isPending ? "Enviando..." : formatTimestamp(timestamp)}</span>
                )}
            </div>
        </div>
    );
}
