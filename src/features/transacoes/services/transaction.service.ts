// Mock temporário em memória: o backend ainda não expõe CRUD manual de transações
// (só leitura de transações sincronizadas via Pluggy) — trocar a implementação
// interna por chamadas reais a `api` quando o endpoint existir, mantendo a assinatura.
import type {
    Category,
    Transaction,
    TransactionFilters,
    TransactionListResult,
    TransactionPayload,
} from "@/features/transacoes/types/transaction";

export const CATEGORIES: Category[] = [
    { id: "alimentacao", label: "Alimentação", icon: "utensils" },
    { id: "transporte", label: "Transporte", icon: "car" },
    { id: "moradia", label: "Moradia", icon: "home" },
    { id: "saude", label: "Saúde", icon: "heart" },
    { id: "educacao", label: "Educação", icon: "graduation-cap" },
    { id: "lazer", label: "Lazer", icon: "gamepad" },
    { id: "compras", label: "Compras", icon: "shopping-cart" },
    { id: "contas", label: "Contas e serviços", icon: "zap" },
    { id: "salario", label: "Salário", icon: "wallet" },
    { id: "freelance", label: "Freelance", icon: "briefcase" },
    { id: "investimentos", label: "Investimentos", icon: "trending-up" },
    { id: "outros", label: "Outros", icon: "tag" },
];

function getCategoryLabel(categoryId: string): string {
    return CATEGORIES.find((category) => category.id === categoryId)?.label ?? "Outros";
}

let nextId = 7;
let transactions: Transaction[] = [
    { id: "1", type: "receita", amount: 4500, description: "Salário", categoryId: "salario", date: "2026-12-05" },
    { id: "2", type: "despesa", amount: 1200, description: "Aluguel", categoryId: "moradia", date: "2026-12-06" },
    { id: "3", type: "despesa", amount: 89.9, description: "Supermercado", categoryId: "alimentacao", date: "2026-12-08" },
    { id: "4", type: "despesa", amount: 45, description: "Uber", categoryId: "transporte", date: "2026-12-09" },
    { id: "5", type: "receita", amount: 800, description: "Projeto freelance", categoryId: "freelance", date: "2026-12-10" },
    { id: "6", type: "despesa", amount: 150, description: "Cinema com a família", categoryId: "lazer", date: "2026-12-12" },
];

const NETWORK_DELAY_MS = 500;

function delay<T>(value: T): Promise<T> {
    return new Promise((resolve) => setTimeout(() => resolve(value), NETWORK_DELAY_MS));
}

function matchesFilters(transaction: Transaction, filters: TransactionFilters): boolean {
    if (filters.type && transaction.type !== filters.type) return false;
    if (filters.categoryId && transaction.categoryId !== filters.categoryId) return false;
    if (filters.dateFrom && transaction.date < filters.dateFrom) return false;
    if (filters.dateTo && transaction.date > filters.dateTo) return false;
    if (filters.search) {
        const term = filters.search.trim().toLowerCase();
        const haystack = `${transaction.description} ${getCategoryLabel(transaction.categoryId)}`.toLowerCase();
        if (term && !haystack.includes(term)) return false;
    }
    return true;
}

export const transactionService = {
    listCategories: (): Promise<Category[]> => delay([...CATEGORIES]),

    list: (filters: TransactionFilters = {}): Promise<TransactionListResult> => {
        const page = filters.page ?? 1;
        const pageSize = filters.pageSize ?? 5;

        const filtered = transactions
            .filter((transaction) => matchesFilters(transaction, filters))
            .sort((a, b) => (a.date < b.date ? 1 : -1));

        const start = (page - 1) * pageSize;
        const data = filtered.slice(start, start + pageSize);

        return delay({ data, total: filtered.length, page, pageSize });
    },

    create: (payload: TransactionPayload): Promise<Transaction> => {
        const created: Transaction = { ...payload, id: String(nextId++) };
        transactions = [created, ...transactions];
        return delay(created);
    },

    update: (id: string, payload: TransactionPayload): Promise<Transaction> => {
        const updated: Transaction = { ...payload, id };
        transactions = transactions.map((transaction) => (transaction.id === id ? updated : transaction));
        return delay(updated);
    },

    remove: (id: string): Promise<void> => {
        transactions = transactions.filter((transaction) => transaction.id !== id);
        return delay(undefined);
    },
};
