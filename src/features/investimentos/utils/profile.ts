import type { InvestorProfile, ProfileAnswers } from "@/features/investimentos/services/profile.service";

export type Draft = Partial<Record<keyof ProfileAnswers, string>>;

export const PROFILE_LABEL: Record<InvestorProfile["profile"], string> = {
    CONSERVATIVE: "Conservador",
    MODERATE: "Moderado",
    AGGRESSIVE: "Arrojado",
};

export const QUESTIONS: { field: keyof ProfileAnswers; title: string; options: [value: string, label: string][] }[] = [
    {
        field: "objective",
        title: "Qual é o seu principal objetivo?",
        options: [
            ["PRESERVE_CAPITAL", "Preservar o dinheiro"],
            ["INCOME", "Ter renda"],
            ["GROWTH", "Fazer o dinheiro crescer"],
        ],
    },
    {
        field: "horizon",
        title: "Em quanto tempo pretende usar o dinheiro?",
        options: [
            ["SHORT", "Até 2 anos"],
            ["MEDIUM", "De 2 a 5 anos"],
            ["LONG", "Mais de 5 anos"],
        ],
    },
    {
        field: "lossReaction",
        title: "Se o valor caísse, o que você faria?",
        options: [
            ["SELL", "Venderia"],
            ["HOLD", "Esperaria"],
            ["BUY_MORE", "Investiria mais"],
        ],
    },
    {
        field: "experience",
        title: "Qual é a sua experiência com investimentos?",
        options: [
            ["NONE", "Nenhuma"],
            ["SOME", "Alguma"],
            ["EXPERIENCED", "Tenho experiência"],
        ],
    },
    {
        field: "capacity",
        title: "Quanto da renda sobra para investir?",
        options: [
            ["LOW", "Até 10%"],
            ["MEDIUM", "De 10% a 30%"],
            ["HIGH", "Mais de 30%"],
        ],
    },
    {
        field: "emergencyReserve",
        title: "Você tem reserva de emergência?",
        options: [
            ["true", "Sim"],
            ["false", "Não"],
        ],
    },
];

export function toDraft(answers: ProfileAnswers): Draft {
    return { ...answers, emergencyReserve: String(answers.emergencyReserve) };
}

export function missingCount(draft: Draft): number {
    return QUESTIONS.filter(({ field }) => !draft[field]).length;
}

/** `null` enquanto faltar resposta. */
export function toAnswers(draft: Draft): ProfileAnswers | null {
    if (missingCount(draft) > 0) return null;
    return { ...draft, emergencyReserve: draft.emergencyReserve === "true" } as ProfileAnswers;
}
