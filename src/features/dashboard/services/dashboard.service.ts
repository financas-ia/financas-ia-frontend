import { api } from "@/services/api";
import type {
    BudgetResponseDTO,
    SpringPage,
    TransactionApiDTO,
    TransactionalCategoryAmountDTO,
} from "@/features/dashboard/types/dashboard";

/**
 * Tamanho de página usado para buscar transações o suficiente para montar
 * todos os indicadores do dashboard (resumo do mês, últimos lançamentos,
 * orçamento preditivo dos últimos 7 dias e receita mensal) em uma única
 * requisição, já ordenada pela data mais recente.
 */
const TRANSACTIONS_PAGE_SIZE = 200;
const BUDGET_PAGE_SIZE = 24;

export const dashboardService = {
    listTransactions: async (): Promise<TransactionApiDTO[]> => {
        const response = await api.get<SpringPage<TransactionApiDTO>>("/transactional", {
            params: { page: 0, size: TRANSACTIONS_PAGE_SIZE, sort: "date,desc" },
        });
        return response.data?.content ?? [];
    },

    listBudgets: async (): Promise<BudgetResponseDTO[]> => {
        const response = await api.get<SpringPage<BudgetResponseDTO>>("/budget", {
            params: { page: 0, size: BUDGET_PAGE_SIZE, sort: "monthYear,desc" },
        });
        return response.data?.content ?? [];
    },

    calculateByCategory: async (
        category: string,
        startDate: string,
        endDate: string
    ): Promise<TransactionalCategoryAmountDTO[]> => {
        const response = await api.get<TransactionalCategoryAmountDTO[]>("/transactional/calculate", {
            params: { category, startDate, endDate },
        });
        return Array.isArray(response.data) ? response.data : [];
    },
};
