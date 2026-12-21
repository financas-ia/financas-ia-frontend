// Serviço do Assistente Financeiro (RF-09).
//
// `sendMessage` é 100% mock: o backend ainda não implementou o endpoint de
// chat (depende de Spring AI + Gemini, trabalho ainda não iniciado — ver
// issue backend #71). A assinatura abaixo (`Promise<ChatMessage>`, recebendo
// `sessionId` e `text`) já é a que a integração real deverá expor, para que a
// troca do mock pela chamada HTTP de fato não exija mudanças na camada de UI
// nem no hook `useChat` — mesmo padrão já adotado em
// `src/features/admin/services/admin.service.ts`.
//
// Como ainda não há dados reais de transação/orçamento disponíveis para o
// assistente consultar, as respostas simuladas são dicas financeiras
// genéricas, sorteadas de um banco fixo de frases plausíveis.
import type { ChatMessage } from "@/features/chatbot/types/chat";

const MIN_DELAY_MS = 800;
const MAX_DELAY_MS = 2000;

/** Chance de a chamada simulada falhar, para exercitar o estado de erro de envio na UI. */
const FAILURE_RATE = 0.1;

const FAKE_ASSISTANT_REPLIES = [
    "Ainda não tenho acesso aos seus dados de transações, mas uma boa prática é revisar seus gastos fixos todo início de mês.",
    "Uma dica simples: tente guardar ao menos 10% da sua renda mensal antes de gastar com itens não essenciais.",
    "Separar os gastos por categoria (moradia, alimentação, lazer) ajuda a enxergar onde dá para cortar primeiro.",
    "Definir um orçamento mensal por categoria é um ótimo primeiro passo para manter as contas sob controle.",
    "Evite múltiplos cartões de crédito ativos ao mesmo tempo: isso dificulta o controle do seu orçamento.",
    "Criar uma reserva de emergência equivalente a alguns meses de despesas traz mais segurança financeira.",
    "Em breve poderei analisar suas transações reais para dar dicas personalizadas sobre seus gastos.",
] as const;

function delay<T>(value: T, ms: number): Promise<T> {
    return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

function randomBetween(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandomReply(): string {
    const index = Math.floor(Math.random() * FAKE_ASSISTANT_REPLIES.length);
    return FAKE_ASSISTANT_REPLIES[index];
}

export const chatService = {
    /**
     * Envia a mensagem do usuário para o assistente e devolve a resposta dele.
     * `sessionId` identifica a conversa (isolamento de contexto do RF-09); no
     * mock ele não é usado para nada além de manter a assinatura final.
     */
    sendMessage: async (sessionId: string, text: string): Promise<ChatMessage> => {
        void sessionId;
        void text;

        const ms = randomBetween(MIN_DELAY_MS, MAX_DELAY_MS);
        await delay(undefined, ms);

        if (Math.random() < FAILURE_RATE) {
            throw new Error("Falha ao enviar mensagem para o assistente.");
        }

        const reply: ChatMessage = {
            id: crypto.randomUUID(),
            role: "assistant",
            content: pickRandomReply(),
            timestamp: new Date().toISOString(),
            status: "sent",
        };

        return reply;
    },
};
