import { api } from "@/services/api";
import type { BudgetResponseDTO, SpringPage } from "@/features/dashboard/types/dashboard";
import type { Transaction } from "@/features/transacoes/types/transaction";

/**
 * Tamanho de página usado para buscar transações o suficiente para montar
 * todos os indicadores do dashboard (resumo do mês, últimos lançamentos,
 * orçamento preditivo dos últimos 7 dias, receita mensal e breakdown por
 * categoria) em uma única requisição, já ordenada pela data mais recente.
 *
 * `GET /transactions` limita a página a, no máximo, 100 itens
 * (`spring.data.web.pageable.max-page-size`) — por isso o Dashboard só
 * considera os 100 lançamentos mais recentes do usuário. Isso é suficiente
 * para os indicadores atuais (mês corrente e últimos 7 dias), mas pode
 * sub-representar a receita mensal dos últimos 6 meses em contas com volume
 * muito alto de lançamentos; paginação múltipla não foi implementada agora.
 */
const TRANSACTIONS_PAGE_SIZE = 100;
const BUDGET_PAGE_SIZE = 24;

export const dashboardService = {
    listTransactions: async (): Promise<Transaction[]> => {
        const response = await api.get<SpringPage<Transaction>>("/transactions", {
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
};
