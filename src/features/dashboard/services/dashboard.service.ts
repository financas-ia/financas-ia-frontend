import { api } from "@/services/api";
import type { BudgetResponseDTO, SpringPage } from "@/features/dashboard/types/dashboard";
import type { Transaction } from "@/features/transacoes/types/transaction";

// Máximo aceito pelo backend por página (`spring.data.web.pageable.max-page-size`).
const TRANSACTIONS_PAGE_SIZE = 100;
/** Meses exibidos no gráfico de receita, incluindo o atual. */
const HISTORY_MONTHS = 6;
const BUDGET_PAGE_SIZE = 24;

export const dashboardService = {
    /** Os lançamentos mais recentes, buscando páginas até cobrir todo o período dos indicadores. */
    listTransactions: async (): Promise<Transaction[]> => {
        const now = new Date();
        const periodStart = new Date(now.getFullYear(), now.getMonth() - (HISTORY_MONTHS - 1), 1);
        const transactions: Transaction[] = [];

        for (let page = 0; ; page += 1) {
            const response = await api.get<SpringPage<Transaction>>("/transactions", {
                params: { page, size: TRANSACTIONS_PAGE_SIZE, sort: "date,desc" },
            });
            const content = response.data?.content ?? [];
            transactions.push(...content);

            const oldest = content.at(-1);
            const isLastPage = page + 1 >= (response.data?.totalPages ?? 1);
            if (!oldest || isLastPage || new Date(oldest.date) < periodStart) return transactions;
        }
    },

    listBudgets: async (): Promise<BudgetResponseDTO[]> => {
        const response = await api.get<SpringPage<BudgetResponseDTO>>("/budget", {
            params: { page: 0, size: BUDGET_PAGE_SIZE, sort: "monthYear,desc" },
        });
        return response.data?.content ?? [];
    },
};
