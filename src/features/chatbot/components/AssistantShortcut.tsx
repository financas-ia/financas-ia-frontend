import Card from "@/components/ui/Card";
import { useAssistant } from "@/features/chatbot/context/assistantContext";
import { SUBJECTS } from "@/features/chatbot/utils/subjects";

/** Atalho do Início: abre o assistente já com uma pergunta pronta. */
export default function AssistantShortcut() {
    const { open } = useAssistant();

    return (
        <Card level="quiet" className="flex flex-col gap-3">
            <h2 className="text-lg font-medium text-(--color-dark)">Pergunte ao assistente</h2>
            <div className="flex flex-wrap gap-2">
                {SUBJECTS.gastos.suggestions.slice(0, 3).map(({ text, icon: Icon }) => (
                    <button
                        key={text}
                        type="button"
                        onClick={() => open("gastos", text)}
                        className="flex min-h-11 items-center gap-2 rounded-(--radius-full) border border-(--color-border) px-4 py-2 text-left text-sm text-(--color-dark) hover:border-(--color-primary) focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
                    >
                        <Icon className="h-4 w-4 shrink-0 text-(--color-primary)" aria-hidden="true" />
                        {text}
                    </button>
                ))}
            </div>
        </Card>
    );
}
