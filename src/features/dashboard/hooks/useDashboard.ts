import { useCallback, useEffect, useState } from "react";
import { dashboardService } from "@/features/dashboard/services/dashboard.service";
import { budgetService, currentMonthYear } from "@/features/orcamentos/services/budget.service";
import type { DashboardData } from "@/features/dashboard/types/dashboard";
import {
    buildMonthSummaryFromTransactions,
    buildWeeklyBudget,
    calculateEconomy,
    monthMovements,
    pickCurrentOrLatestBudget,
} from "@/features/dashboard/utils/dashboardCalculations";

import {
    buildCategorySpend,
    buildComparison,
    buildCumulativeSpend,
    buildMonthlyFlow,
    buildTopExpenses,
} from "@/features/dashboard/utils/dashboardInsights";

const RECENT_TRANSACTIONS_COUNT = 5;

export function useDashboard() {
    const [data, setData] = useState<DashboardData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchDashboard = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const [transactions, budgets] = await Promise.all([
                dashboardService.listTransactions(),
                dashboardService.listBudgets(),
            ]);

            const budget = pickCurrentOrLatestBudget(budgets);
            const monthSummary = buildMonthSummaryFromTransactions(transactions);

            // O registro do mês é criado automaticamente, mas monthBudget fica nulo
            // até o usuário definir um valor — nesse caso vale como "sem orçamento".
            // Um orçamento de outro mês não é comparado com os gastos deste.
            let budgetUsage = null;
            if (budget?.monthBudget != null && budget.monthYear === currentMonthYear()) {
                const monthExpenses = await budgetService.getMonthExpenses();
                budgetUsage = {
                    monthBudget: budget.monthBudget,
                    monthExpenses,
                    percent: budget.monthBudget > 0 ? (monthExpenses / budget.monthBudget) * 100 : 0,
                };
            }

            setData({
                summary: {
                    ...monthSummary,
                    economia: calculateEconomy(budgetUsage, monthSummary.saldoAtual),
                },
                recentTransactions: transactions.slice(0, RECENT_TRANSACTIONS_COUNT),
                monthIncome: monthMovements(transactions, "INCOME"),
                monthExpenses: monthMovements(transactions, "EXPENSE"),
                monthlyFlow: buildMonthlyFlow(transactions),
                cumulativeSpend: buildCumulativeSpend(transactions),
                comparison: buildComparison(transactions),
                topExpenses: buildTopExpenses(transactions),
                weeklyBudget: buildWeeklyBudget(transactions),
                categorySpend: buildCategorySpend(transactions),
                budgetUsage,
                hasAnyData: transactions.length > 0 || budget !== null,
            });
        } catch {
            setError("Não foi possível carregar os dados do dashboard.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void fetchDashboard();
    }, [fetchDashboard]);

    return { data, isLoading, error, refetch: fetchDashboard };
}
