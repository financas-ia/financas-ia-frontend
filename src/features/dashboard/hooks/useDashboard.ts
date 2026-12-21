import { useCallback, useEffect, useState } from "react";
import { dashboardService } from "@/features/dashboard/services/dashboard.service";
import type { DashboardData } from "@/features/dashboard/types/dashboard";
import {
    buildCategoryBreakdown,
    buildMonthSummaryFromTransactions,
    buildMonthlyRevenue,
    buildWeeklyBudget,
    currentMonthRange,
    economyFromBudget,
    pickCurrentOrLatestBudget,
} from "@/features/dashboard/utils/dashboardCalculations";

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

            const distinctCategories = [...new Set(transactions.map((transaction) => transaction.category))];
            const { startDate, endDate } = currentMonthRange();
            const categoryResults = await Promise.all(
                distinctCategories.map((category) =>
                    dashboardService
                        .calculateByCategory(category, startDate, endDate)
                        .catch(() => [])
                )
            );

            const budgetUsage = budget
                ? {
                      monthBudget: budget.monthBudget,
                      monthExpenses: budget.monthExpenses,
                      percent: budget.monthBudget > 0 ? (budget.monthExpenses / budget.monthBudget) * 100 : 0,
                  }
                : null;

            setData({
                summary: {
                    ...monthSummary,
                    economia: economyFromBudget(budget),
                },
                recentTransactions: transactions.slice(0, RECENT_TRANSACTIONS_COUNT),
                monthlyRevenue: buildMonthlyRevenue(transactions),
                weeklyBudget: buildWeeklyBudget(transactions),
                categoryBreakdown: buildCategoryBreakdown(categoryResults.flat()),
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
