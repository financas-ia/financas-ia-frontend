import Tooltip from "@/components/ui/Tooltip";
import { useState } from "react";
import { Maximize2, Minimize2, X } from "lucide-react";
import Modal from "@/components/ui/Modal";
import ChatPanel from "@/features/chatbot/components/ChatPanel";
import ClearHistoryButton from "@/features/chatbot/components/ClearHistoryButton";
import type { useChat } from "@/features/chatbot/hooks/useChat";
import { chatService } from "@/features/chatbot/services/chat.service";
import { SUBJECTS, type Subject } from "@/features/chatbot/utils/subjects";
import { investmentService } from "@/features/investimentos/services/investment.service";

const TITLE_ID = "assistant-title";
const CLEAR: Record<Subject, () => Promise<void>> = {
    gastos: chatService.clearHistory,
    investimentos: investmentService.clearHistory,
};

interface AssistantSheetProps {
    isOpen: boolean;
    onClose: () => void;
    subject: Subject;
    onSubjectChange: (subject: Subject) => void;
    chats: Record<Subject, ReturnType<typeof useChat>>;
}

/** Painel do assistente sobre a tela atual: lateral no computador, quase tela cheia no celular. */
export default function AssistantSheet({ isOpen, onClose, subject, onSubjectChange, chats }: AssistantSheetProps) {
    const chat = chats[subject];
    const current = SUBJECTS[subject];
    const [isExpanded, setIsExpanded] = useState(false);
    const ResizeIcon = isExpanded ? Minimize2 : Maximize2;
    // Em tela inteira, o conteúdo fica numa coluna para a leitura não se espalhar.
    const column = isExpanded ? "mx-auto w-full max-w-3xl" : "";

    return (
        <Modal isOpen={isOpen} onClose={onClose} titleId={TITLE_ID} variant="panel" expanded={isExpanded}>
            <header className={`flex shrink-0 flex-col gap-2 border-b border-(--color-border) p-3 ${column}`}>
                <div className="flex items-center gap-2">
                    <h2 id={TITLE_ID} className="min-w-0 flex-1 text-lg font-medium text-(--color-dark)">
                        Assistente
                    </h2>
                    <ClearHistoryButton
                        key={subject}
                        clear={CLEAR[subject]}
                        onCleared={chat.reset}
                        disabled={chat.isSending}
                        description={current.clearDescription}
                    />
                    {/* No celular o painel já ocupa quase a tela toda. */}
                    <Tooltip side="bottom" label={isExpanded ? "Voltar ao painel lateral" : "Abrir em tela inteira"}>
                    <button
                        type="button"
                        onClick={() => setIsExpanded((value) => !value)}
                        aria-label={isExpanded ? "Voltar ao painel lateral" : "Abrir em tela inteira"}
                        className="hidden h-10 w-10 items-center justify-center rounded-(--radius-md) text-(--color-dark) focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary) md:flex"
                    >
                        <ResizeIcon size={18} aria-hidden="true" />
                    </button>
                    </Tooltip>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Fechar o assistente"
                        className="flex h-10 w-10 items-center justify-center rounded-(--radius-md) text-(--color-dark) focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary)"
                    >
                        <X size={20} aria-hidden="true" />
                    </button>
                </div>
                <div role="group" aria-label="Assunto" className="grid grid-cols-2 gap-1 rounded-(--radius-md) bg-(--color-surface-sunken) p-1">
                    {(Object.keys(SUBJECTS) as Subject[]).map((key) => (
                        <button
                            key={key}
                            type="button"
                            aria-pressed={key === subject}
                            onClick={() => onSubjectChange(key)}
                            className={`min-h-10 rounded-(--radius-sm) px-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary) ${
                                key === subject
                                    ? "bg-(--color-surface) font-semibold text-(--color-dark) shadow-(--shadow-segment)"
                                    : "text-(--color-muted)"
                            }`}
                        >
                            {SUBJECTS[key].label}
                        </button>
                    ))}
                </div>
                <p className="text-xs text-(--color-muted)">{current.about}</p>
            </header>

            <div className={`flex min-h-0 flex-1 flex-col ${column}`}>
                {/* A chave por assunto impede que um texto começado passe de uma conversa para a outra. */}
                <ChatPanel
                    key={subject}
                    chat={chat}
                    emptyText={current.emptyText}
                    suggestions={current.suggestions}
                    placeholder={current.placeholder}
                    onNavigate={onClose}
                />
            </div>
        </Modal>
    );
}
