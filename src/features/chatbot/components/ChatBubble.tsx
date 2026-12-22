import Button from "@/components/ui/Button";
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
        <div className={`flex flex-col gap-1 max-w-[85%] md:max-w-[75%] ${isUser ? "ml-auto items-end" : "items-start"}`}>
            <div
                role={hasError ? "alert" : undefined}
                className={`rounded-(--radius-md) px-4 py-3 text-sm ${
                    isUser
                        ? "bg-(--color-secondary) text-(--color-on-dark-surface)"
                        : "bg-(--color-primary)/10 text-(--color-dark)"
                } ${isPending ? "opacity-70" : ""} ${hasError ? "border border-(--color-danger)" : ""}`}
            >
                <p className="whitespace-pre-wrap break-words">{content}</p>

                {isPending && (
                    <span className="mt-1 flex items-center gap-1.5 text-xs">
                        <span
                            aria-hidden="true"
                            className="w-3 h-3 rounded-full border-2 border-current border-t-transparent animate-spin"
                        />
                        Enviando...
                    </span>
                )}

                {hasError && (
                    <div className="mt-2 flex flex-col gap-2">
                        <span className="text-xs">Falha ao enviar</span>
                        <Button
                            type="button"
                            variant="secondary"
                            tone="danger"
                            size="sm"
                            onClick={() => onRetry?.(id)}
                        >
                            Tentar novamente
                        </Button>
                    </div>
                )}
            </div>
            <span className="text-xs text-(--color-muted)">{formatTimestamp(timestamp)}</span>
        </div>
    );
}
