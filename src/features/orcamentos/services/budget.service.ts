import { api } from "@/services/api";
import type { BudgetResponseDTO, SpringPage } from "@/features/dashboard/types/dashboard";
import type { Transaction } from "@/features/transacoes/types/transaction";
import { currentMonthRange } from "@/features/dashboard/utils/dashboardCalculations";

/** Máximo que o backend aceita por página. */
const PAGE_SIZE = 100;

/** Mês corrente no formato do backend (`MM/yyyy`). */
export function currentMonthYear(now = new Date()): string {
    return `${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}`;
}

export const budgetService = {
    /** Registro do mês corrente, ou `null` se ainda não existir. */
    getCurrent: async (): Promise<BudgetResponseDTO | null> => {
        const response = await api.get<SpringPage<BudgetResponseDTO>>("/budget", {
            params: { monthYear: currentMonthYear(), size: 1 },
        });
        return response.data.content[0] ?? null;
    },

    /** Cria ou altera o valor do orçamento do mês corrente. */
    define: async (value: number): Promise<BudgetResponseDTO> => {
        const response = await api.post<BudgetResponseDTO>("/budget", { budget: value });
        return response.data;
    },

    /**
     * Despesas do mês somadas a partir dos lançamentos: o `monthExpenses` do
     * orçamento só é recalculado de madrugada e ficaria zerado ou defasado.
     */
    getMonthExpenses: async (): Promise<number> => {
        let total = 0;
        let page = 0;
        let totalPages = 1;

        while (page < totalPages) {
            const response = await api.get<SpringPage<Transaction>>("/transactions", {
                params: { ...currentMonthRange(), type: "DEBIT", page, size: PAGE_SIZE },
            });
            total += response.data.content.reduce((sum, item) => sum + Math.abs(item.amount), 0);
            totalPages = response.data.totalPages;
            page += 1;
        }

        return Math.round(total * 100) / 100;
    },
};
