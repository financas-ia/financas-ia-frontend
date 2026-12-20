// Mock temporário em memória: o backend ainda não expõe esse modelo de dados
// (metas de economia) — trocar a implementação interna por chamadas reais a
// `api` quando o endpoint existir, mantendo a assinatura.
import type { SavingsGoal, SavingsGoalPayload } from "@/features/orcamentos/types/savingsGoal";

let nextId = 3;
let goals: SavingsGoal[] = [
    { id: "1", name: "Viagem de férias", targetAmount: 5000, currentAmount: 1800, dueDate: "2027-01-15" },
    { id: "2", name: "Reserva de emergência", targetAmount: 10000, currentAmount: 10000 },
];

const NETWORK_DELAY_MS = 500;

function delay<T>(value: T): Promise<T> {
    return new Promise((resolve) => setTimeout(() => resolve(value), NETWORK_DELAY_MS));
}

export const savingsGoalService = {
    list: (): Promise<SavingsGoal[]> => delay([...goals]),

    create: (payload: SavingsGoalPayload): Promise<SavingsGoal> => {
        const created: SavingsGoal = { ...payload, id: String(nextId++) };
        goals = [created, ...goals];
        return delay(created);
    },

    update: (id: string, payload: SavingsGoalPayload): Promise<SavingsGoal> => {
        const updated: SavingsGoal = { ...payload, id };
        goals = goals.map((goal) => (goal.id === id ? updated : goal));
        return delay(updated);
    },

    remove: (id: string): Promise<void> => {
        goals = goals.filter((goal) => goal.id !== id);
        return delay(undefined);
    },
};
