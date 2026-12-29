import { useLayoutEffect, useRef, type FormEvent, type KeyboardEvent } from "react";
import { ArrowUp } from "lucide-react";

const MAX_HEIGHT_PX = 144;
const MAX_LENGTH = 1000;

interface ChatComposerProps {
    value: string;
    onChange: (value: string) => void;
    onSend: () => void;
    disabled: boolean;
    placeholder?: string;
}

/** Campo que cresce com o texto: Enter envia, Shift+Enter quebra a linha. */
export default function ChatComposer({ value, onChange, onSend, disabled, placeholder = "Pergunte sobre suas finanças..." }: ChatComposerProps) {
    const ref = useRef<HTMLTextAreaElement>(null);

    useLayoutEffect(() => {
        const field = ref.current;
        if (!field) return;
        field.style.height = "auto";
        field.style.height = `${Math.min(field.scrollHeight, MAX_HEIGHT_PX)}px`;
    }, [value]);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        onSend();
        ref.current?.focus();
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
        // Durante a composição (acentos, teclados asiáticos) o Enter só confirma o caractere.
        if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
        submit(event);
    };

    return (
        <form noValidate onSubmit={submit} className="shrink-0 border-t border-(--color-border) p-3">
            <div className="flex items-end gap-2 rounded-(--radius-lg) border border-(--color-border) bg-(--color-background) p-2 focus-within:border-(--color-primary) focus-within:ring-2 focus-within:ring-(--color-primary)/30">
                <textarea
                    ref={ref}
                    rows={1}
                    maxLength={MAX_LENGTH}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    onKeyDown={handleKeyDown}
                    aria-label="Digite sua mensagem"
                    aria-describedby="chat-hint"
                    placeholder={placeholder}
                    className="min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-(--color-dark) outline-none placeholder:text-(--color-muted)"
                />
                <button
                    type="submit"
                    aria-label="Enviar mensagem"
                    disabled={disabled || !value.trim()}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-(--radius-full) bg-(--color-primary) text-(--color-on-primary) transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    <ArrowUp className="w-5 h-5" aria-hidden="true" />
                </button>
            </div>
            <p aria-live="polite" className="text-center text-xs text-(--color-danger-text)">
                {value.length >= MAX_LENGTH ? `Limite de ${MAX_LENGTH} caracteres atingido.` : ""}
            </p>
            <p id="chat-hint" className="mt-2 text-center text-xs text-(--color-muted)">
                As respostas podem ter erros: confira valores importantes.
                <span className="hidden sm:inline"> Enter envia, Shift+Enter quebra a linha.</span>
            </p>
        </form>
    );
}
