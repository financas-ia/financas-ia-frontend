import { ChartPie, Clock, Scale, Waves } from "lucide-react";
import ChatPanel from "@/features/chatbot/components/ChatPanel";
import ClearHistoryButton from "@/features/chatbot/components/ClearHistoryButton";
import { useChat } from "@/features/chatbot/hooks/useChat";
import { investmentService } from "@/features/investimentos/services/investment.service";

const SUGGESTIONS = [
    { text: "O que é liquidez?", hint: "Quando o dinheiro volta para a sua mão", icon: Waves },
    { text: "Qual a diferença entre renda fixa e variável?", hint: "Como cada uma rende e oscila", icon: Scale },
    { text: "O que é diversificação?", hint: "Por que não concentrar tudo", icon: ChartPie },
    { text: "Como o prazo muda o risco?", hint: "Curto, médio e longo prazo", icon: Clock },
] as const;

export default function InvestimentosPage() {
    const chat = useChat(investmentService.sendMessage);

    return (
        <ChatPanel
            chat={chat}
            title="Investimentos"
            subtitle="Explica conceitos; não vê sua carteira nem indica onde investir"
            emptyText="Tire dúvidas sobre conceitos. Não vejo sua carteira nem indico onde investir."
            suggestions={SUGGESTIONS}
            placeholder="Pergunte sobre investimentos..."
            action={
                <ClearHistoryButton
                    clear={investmentService.clearHistory}
                    onCleared={chat.reset}
                    disabled={chat.isSending}
                    description="A conversa sobre investimentos será apagada. A do Chatbot continua."
                />
            }
        />
    );
}
