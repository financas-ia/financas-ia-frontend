import { CircleAlert, RotateCw } from "lucide-react";
import { Link } from "react-router-dom";
import AssistantAvatar from "@/features/chatbot/components/AssistantAvatar";
import ReplyText from "@/features/chatbot/components/ReplyText";
import { actionLink } from "@/features/chatbot/utils/action";
import CitedAssetCard from "@/features/investimentos/components/CitedAssetCard";
import type { ChatMessage } from "@/features/chatbot/types/chat";

interface ChatBubbleProps {
    message: ChatMessage;
    onRetry?: (messageId: string) => void;
    /** Chamado ao usar o atalho da resposta, para o painel sair da frente. */
    onNavigate?: () => void;
}

function formatTimestamp(timestamp: string): string {
    return new Date(timestamp).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

export default function ChatBubble({ message, onRetry, onNavigate }: ChatBubbleProps) {
    const { role, content, timestamp, status, id } = message;
    const isUser = role === "user";
    const hasError = status === "error";
    const isPending = status === "pending";
    const link = actionLink(message.action);

    return (
        <div className={`animate-rise flex gap-2 ${isUser ? "justify-end" : "justify-start"}`}>
            {!isUser && <AssistantAvatar />}
            <div className={`flex min-w-0 max-w-[85%] flex-col gap-1 md:max-w-[75%] ${isUser ? "items-end" : "items-start"} ${message.assets?.length ? "w-full" : ""}`}>
                <div
                    className={`rounded-(--radius-lg) px-4 py-3 text-sm ${
                        isUser
                            ? "rounded-br-[4px] bg-(--color-primary) text-(--color-on-primary)"
                            : "rounded-tl-[4px] bg-(--color-surface-sunken) text-(--color-dark)"
                    } ${isPending ? "opacity-70" : ""}`}
                >
                    {isUser ? <p className="whitespace-pre-wrap break-words">{content}</p> : <ReplyText content={content} />}
                </div>
                {message.assets?.map((asset) => (
                    <CitedAssetCard key={asset.code} asset={asset} onNavigate={onNavigate} />
                ))}
                {link && (
                    <Link
                        to={link.to}
                        onClick={onNavigate}
                        className="inline-flex min-h-11 items-center rounded-(--radius-md) border border-(--color-primary) px-3 text-sm font-medium text-(--color-primary-text) focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary)"
                    >
                        {link.label}
                    </Link>
                )}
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
