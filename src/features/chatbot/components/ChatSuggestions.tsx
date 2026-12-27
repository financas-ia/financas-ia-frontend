import { PiggyBank, Receipt, Target, TrendingUp } from "lucide-react";

const SUGGESTIONS = [
    { text: "Quanto gastei esse mês?", hint: "Total e principais categorias", icon: Receipt },
    { text: "Como economizar mais?", hint: "Ideias a partir dos seus gastos", icon: PiggyBank },
    { text: "Resumo do meu orçamento", hint: "Quanto já foi usado e quanto resta", icon: Target },
    { text: "Onde meus gastos aumentaram?", hint: "Comparação com o mês anterior", icon: TrendingUp },
] as const;

interface ChatSuggestionsProps {
    onSelect: (text: string) => void;
    disabled?: boolean;
}

export default function ChatSuggestions({ onSelect, disabled }: ChatSuggestionsProps) {
    return (
        <div className="grid w-full max-w-xl grid-cols-1 gap-3 sm:grid-cols-2">
            {SUGGESTIONS.map(({ text, hint, icon: Icon }) => (
                <button
                    key={text}
                    type="button"
                    disabled={disabled}
                    onClick={() => onSelect(text)}
                    className="flex items-start gap-3 rounded-(--radius-lg) border border-(--color-border) p-3 text-left transition-colors hover:border-(--color-primary) hover:bg-(--color-primary)/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) disabled:opacity-50"
                >
                    <Icon className="mt-0.5 w-5 h-5 shrink-0 text-(--color-primary)" aria-hidden="true" />
                    <span className="flex flex-col">
                        <span className="text-sm font-medium text-(--color-dark)">{text}</span>
                        <span className="hidden text-xs text-(--color-muted) sm:block">{hint}</span>
                    </span>
                </button>
            ))}
        </div>
    );
}
