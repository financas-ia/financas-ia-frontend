import type { LucideIcon } from "lucide-react";

export interface ChatSuggestion {
    text: string;
    hint: string;
    icon: LucideIcon;
}

interface ChatSuggestionsProps {
    suggestions: readonly ChatSuggestion[];
    onSelect: (text: string) => void;
    disabled?: boolean;
}

export default function ChatSuggestions({ suggestions, onSelect, disabled }: ChatSuggestionsProps) {
    return (
        <div className="grid w-full min-w-0 max-w-xl grid-cols-1 gap-3 sm:grid-cols-2">
            {suggestions.map(({ text, hint, icon: Icon }) => (
                <button
                    key={text}
                    type="button"
                    disabled={disabled}
                    onClick={() => onSelect(text)}
                    className="flex items-start gap-3 rounded-(--radius-lg) border border-(--color-border) p-3 text-left transition-colors hover:border-(--color-primary) hover:bg-(--color-primary)/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) disabled:opacity-50"
                >
                    <Icon className="mt-0.5 w-5 h-5 shrink-0 text-(--color-primary)" aria-hidden="true" />
                    <span className="flex min-w-0 flex-col break-words">
                        <span className="text-sm font-medium text-(--color-dark)">{text}</span>
                        <span className="hidden text-xs text-(--color-muted) sm:block">{hint}</span>
                    </span>
                </button>
            ))}
        </div>
    );
}
