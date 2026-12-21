/** Bolha do assistente exibida enquanto a resposta ainda não chegou. */
export default function ChatTypingIndicator() {
    return (
        <div className="flex flex-col gap-1 max-w-[85%] md:max-w-[75%]">
            <div className="bg-(--color-primary)/10 text-(--color-dark) rounded-(--radius-md) px-4 py-3 flex items-center gap-1.5">
                <span className="sr-only">Assistente digitando</span>
                <span aria-hidden="true" className="w-2 h-2 rounded-full bg-(--color-muted) animate-pulse" />
                <span
                    aria-hidden="true"
                    className="w-2 h-2 rounded-full bg-(--color-muted) animate-pulse [animation-delay:150ms]"
                />
                <span
                    aria-hidden="true"
                    className="w-2 h-2 rounded-full bg-(--color-muted) animate-pulse [animation-delay:300ms]"
                />
            </div>
        </div>
    );
}
