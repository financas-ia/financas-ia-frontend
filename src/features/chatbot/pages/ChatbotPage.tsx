import { PiggyBank, Receipt, Target, TrendingUp } from "lucide-react";
import Badge from "@/components/ui/Badge";
import ChatPanel from "@/features/chatbot/components/ChatPanel";
import { useChat } from "@/features/chatbot/hooks/useChat";

const SUGGESTIONS = [
    { text: "Quanto gastei esse mês?", hint: "Total e principais categorias", icon: Receipt },
    { text: "Como economizar mais?", hint: "Ideias a partir dos seus gastos", icon: PiggyBank },
    { text: "Resumo do meu orçamento", hint: "Quanto já foi usado e quanto resta", icon: Target },
    { text: "Onde meus gastos aumentaram?", hint: "Comparação com o mês anterior", icon: TrendingUp },
] as const;

export default function ChatbotPage() {
    const chat = useChat();

    return (
        <ChatPanel
            chat={chat}
            title="Assistente financeiro"
            subtitle="Responde sobre seus lançamentos e orçamento"
            emptyText="Escolha uma pergunta ou escreva a sua."
            suggestions={SUGGESTIONS}
            action={<Badge variant="default">Beta</Badge>}
        />
    );
}
