import { ChartPie, Clock, Scale, Waves } from "lucide-react";
import ChatPanel from "@/features/chatbot/components/ChatPanel";
import ClearHistoryButton from "@/features/chatbot/components/ClearHistoryButton";
import { useChat } from "@/features/chatbot/hooks/useChat";
import { investmentService } from "@/features/investimentos/services/investment.service";

const SUGGESTIONS = [
    { text: "Explique como minha carteira está dividida", hint: "A partir dos bancos conectados", icon: ChartPie },
    { text: "O que é liquidez?", hint: "Quando o dinheiro volta para a sua mão", icon: Waves },
    { text: "Qual a diferença entre renda fixa e variável?", hint: "Como cada uma rende e oscila", icon: Scale },
    { text: "Como o prazo muda o risco?", hint: "Curto, médio e longo prazo", icon: Clock },
] as const;

export default function ConversaPage() {
    const chat = useChat(investmentService.sendMessage);

    return (
        <ChatPanel
            embedded
            chat={chat}
            title="Conversa"
            subtitle="Explica conceitos e a carteira conectada; não indica onde investir"
            emptyText="Pergunte sobre conceitos ou sobre a sua carteira conectada. Não indico onde investir."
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
