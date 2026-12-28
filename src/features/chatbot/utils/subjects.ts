import { ChartPie, Clock, PiggyBank, Receipt, Scale, Target, TrendingUp, Waves } from "lucide-react";

export type Subject = "gastos" | "investimentos";

export const SUBJECTS = {
    gastos: {
        label: "Meus gastos",
        about: "Responde sobre seus lançamentos e orçamento.",
        emptyText: "Escolha uma pergunta ou escreva a sua.",
        placeholder: "Pergunte sobre suas finanças...",
        clearDescription: "A conversa sobre seus gastos será apagada. A de investimentos continua.",
        suggestions: [
            { text: "Quanto gastei esse mês?", hint: "Total e principais categorias", icon: Receipt },
            { text: "Como economizar mais?", hint: "Ideias a partir dos seus gastos", icon: PiggyBank },
            { text: "Resumo do meu orçamento", hint: "Quanto já foi usado e quanto resta", icon: Target },
            { text: "Onde meus gastos aumentaram?", hint: "Comparação com o mês anterior", icon: TrendingUp },
        ],
    },
    investimentos: {
        label: "Investimentos",
        about: "Explica conceitos e a carteira conectada; não indica onde investir.",
        emptyText: "Pergunte sobre conceitos ou sobre a sua carteira conectada. Não indico onde investir.",
        placeholder: "Pergunte sobre investimentos...",
        clearDescription: "A conversa sobre investimentos será apagada. A de gastos continua.",
        suggestions: [
            { text: "Explique como minha carteira está dividida", hint: "A partir dos bancos conectados", icon: ChartPie },
            { text: "O que é liquidez?", hint: "Quando o dinheiro volta para a sua mão", icon: Waves },
            { text: "Qual a diferença entre renda fixa e variável?", hint: "Como cada uma rende e oscila", icon: Scale },
            { text: "Como o prazo muda o risco?", hint: "Curto, médio e longo prazo", icon: Clock },
        ],
    },
} as const;

/** Assunto em que o assistente abre a partir de cada tela. */
export const subjectForPath = (pathname: string): Subject =>
    pathname.startsWith("/investimentos") ? "investimentos" : "gastos";
