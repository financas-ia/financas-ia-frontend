import AssistantAvatar from "@/features/chatbot/components/AssistantAvatar";

/** Bolha do assistente exibida enquanto a resposta ainda não chegou. */
export default function ChatTypingIndicator() {
    return (
        <div className="flex gap-2">
            <AssistantAvatar />
            <div className="flex items-center gap-1.5 rounded-(--radius-lg) rounded-tl-[4px] bg-(--color-surface-sunken) px-4 py-4">
                <span className="sr-only">Assistente digitando</span>
                {[0, 150, 300].map((delay) => (
                    <span
                        key={delay}
                        aria-hidden="true"
                        style={{ animationDelay: `${delay}ms` }}
                        className="w-2 h-2 rounded-full bg-(--color-muted) motion-safe:animate-bounce"
                    />
                ))}
            </div>
        </div>
    );
}
