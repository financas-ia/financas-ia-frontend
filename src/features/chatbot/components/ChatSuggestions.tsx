import Chip from "@/components/ui/Chip";

const SUGGESTIONS = [
    "Quanto gastei esse mês?",
    "Como economizar mais?",
    "Resumo do meu orçamento",
] as const;

interface ChatSuggestionsProps {
    onSelect: (text: string) => void;
    disabled?: boolean;
}

export default function ChatSuggestions({ onSelect, disabled }: ChatSuggestionsProps) {
    return (
        <div className="flex flex-wrap justify-center gap-2">
            {SUGGESTIONS.map((suggestion) => (
                <Chip key={suggestion} active={false} onClick={() => onSelect(suggestion)} disabled={disabled}>
                    {suggestion}
                </Chip>
            ))}
        </div>
    );
}
