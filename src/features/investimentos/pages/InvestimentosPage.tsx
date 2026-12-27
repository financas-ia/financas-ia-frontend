import { useState } from "react";
import { ChartPie, Clock, Scale, Trash2, Waves } from "lucide-react";
import { toast } from "react-toastify";
import ConfirmModal from "@/components/ui/ConfirmModal";
import ChatPanel from "@/features/chatbot/components/ChatPanel";
import { useChat } from "@/features/chatbot/hooks/useChat";
import { investmentService } from "@/features/investimentos/services/investment.service";
import { notifyError } from "@/lib/notify";

const SUGGESTIONS = [
    { text: "O que é liquidez?", hint: "Quando o dinheiro volta para a sua mão", icon: Waves },
    { text: "Qual a diferença entre renda fixa e variável?", hint: "Como cada uma rende e oscila", icon: Scale },
    { text: "O que é diversificação?", hint: "Por que não concentrar tudo", icon: ChartPie },
    { text: "Como o prazo muda o risco?", hint: "Curto, médio e longo prazo", icon: Clock },
] as const;

export default function InvestimentosPage() {
    const chat = useChat(investmentService.sendMessage);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [isClearing, setIsClearing] = useState(false);

    const clearHistory = async () => {
        setIsClearing(true);
        try {
            await investmentService.clearHistory();
            chat.reset();
            toast.success("Histórico apagado.");
            setIsConfirmOpen(false);
        } catch {
            notifyError("Não foi possível apagar o histórico.");
        }
        setIsClearing(false);
    };

    return (
        <>
            <ChatPanel
                chat={chat}
                title="Investimentos"
                subtitle="Explica conceitos; não vê sua carteira nem indica onde investir"
                emptyText="Tire dúvidas sobre conceitos. Não vejo sua carteira nem indico onde investir."
                suggestions={SUGGESTIONS}
                placeholder="Pergunte sobre investimentos..."
                // Sempre disponível: o histórico fica no servidor mesmo com a tela vazia.
                action={
                    <button
                        type="button"
                        onClick={() => setIsConfirmOpen(true)}
                        disabled={chat.isSending}
                        className="flex items-center gap-1.5 rounded-(--radius-md) p-2 text-sm text-(--color-muted) hover:bg-(--color-background) hover:text-(--color-dark) focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary) disabled:opacity-50"
                    >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                        <span className="sr-only sm:not-sr-only">Apagar histórico</span>
                    </button>
                }
            />
            <ConfirmModal
                isOpen={isConfirmOpen}
                title="Apagar histórico?"
                description="A conversa sobre investimentos será apagada. A do Chatbot continua."
                confirmLabel="Apagar"
                confirmingLabel="Apagando..."
                isConfirming={isClearing}
                onConfirm={() => void clearHistory()}
                onCancel={() => setIsConfirmOpen(false)}
            />
        </>
    );
}
