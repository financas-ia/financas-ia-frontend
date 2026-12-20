// Mock temporário em memória: o backend ainda não expõe esse modelo de dados
// (limites mensais por categoria) — trocar a implementação interna por
// chamadas reais a `api` quando o endpoint existir, mantendo a assinatura.
import type { CategoryLimit, CategoryLimitPayload } from "@/features/orcamentos/types/categoryLimit";

let nextId = 3;
let limits: CategoryLimit[] = [
    { id: "1", categoryId: "alimentacao", limitAmount: 800, currentSpent: 650 },
    { id: "2", categoryId: "lazer", limitAmount: 300, currentSpent: 320 },
];

const NETWORK_DELAY_MS = 500;

function delay<T>(value: T): Promise<T> {
    return new Promise((resolve) => setTimeout(() => resolve(value), NETWORK_DELAY_MS));
}

export const categoryLimitService = {
    list: (): Promise<CategoryLimit[]> => delay([...limits]),

    create: (payload: CategoryLimitPayload): Promise<CategoryLimit> => {
        const created: CategoryLimit = { ...payload, id: String(nextId++) };
        limits = [created, ...limits];
        return delay(created);
    },

    update: (id: string, payload: CategoryLimitPayload): Promise<CategoryLimit> => {
        const updated: CategoryLimit = { ...payload, id };
        limits = limits.map((limit) => (limit.id === id ? updated : limit));
        return delay(updated);
    },

    remove: (id: string): Promise<void> => {
        limits = limits.filter((limit) => limit.id !== id);
        return delay(undefined);
    },
};
