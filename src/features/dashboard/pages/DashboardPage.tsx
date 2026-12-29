import { useState } from "react";
import MovementsModal from "@/features/dashboard/components/MovementsModal";
import AssistantShortcut from "@/features/chatbot/components/AssistantShortcut";
import { useDashboard } from "@/features/dashboard/hooks/useDashboard";
import SummaryCards from "@/features/dashboard/components/SummaryCards";
import RecentTransactionsCard from "@/features/dashboard/components/RecentTransactionsCard";
import MonthlyFlowChart from "@/features/dashboard/components/MonthlyFlowChart";
import CumulativeSpendChart from "@/features/dashboard/components/CumulativeSpendChart";
import PaceCards from "@/features/dashboard/components/PaceCards";
import TopExpensesCard from "@/features/dashboard/components/TopExpensesCard";
import WeeklyBudgetChart from "@/features/dashboard/components/WeeklyBudgetChart";
import CollapsibleOnMobile from "@/features/dashboard/components/CollapsibleOnMobile";
import CategorySpendCard from "@/features/dashboard/components/CategorySpendCard";
import PrimaryAccountCard from "@/features/dashboard/components/PrimaryAccountCard";
import BudgetUsageCard from "@/features/dashboard/components/BudgetUsageCard";
import DashboardSkeleton from "@/features/dashboard/components/DashboardSkeleton";
import DashboardErrorState from "@/features/dashboard/components/DashboardErrorState";
import DashboardEmptyState from "@/features/dashboard/components/DashboardEmptyState";
import { getGreeting, getMonthHeadline } from "@/features/dashboard/utils/greeting";
import { getCurrentUser } from "@/lib/auth";
import { useTheme } from "@/hooks/useTheme";

export default function DashboardPage() {
    const { data, isLoading, error, refetch } = useDashboard();
    const { theme } = useTheme();
    const [movements, setMovements] = useState<"INCOME" | "EXPENSE" | null>(null);
    const firstName = getCurrentUser()?.name.split(" ")[0] ?? "";

    const renderContent = () => {
        if (isLoading) return <DashboardSkeleton />;
        if (error) return <DashboardErrorState onRetry={refetch} />;
        if (!data || !data.hasAnyData) return <DashboardEmptyState />;

        return (
            <>
                <SummaryCards
                    summary={data.summary}
                    comparison={data.comparison}
                    budgetUsage={data.budgetUsage}
                    onShowMovements={setMovements}
                />
                {movements && (
                    <MovementsModal
                        title={movements === "INCOME" ? "Receitas do mês" : "Despesas do mês"}
                        total={movements === "INCOME" ? data.summary.receitas : data.summary.despesas}
                        transactions={movements === "INCOME" ? data.monthIncome : data.monthExpenses}
                        onClose={() => setMovements(null)}
                    />
                )}
                <PaceCards
                    spentToDate={data.comparison.current.despesas}
                    budget={data.budgetUsage?.monthBudget ?? null}
                />
                <AssistantShortcut />
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 flex flex-col gap-6 min-w-0">
                        <CumulativeSpendChart
                            key={`cumulative-${theme}`}
                            data={data.cumulativeSpend}
                            budget={data.budgetUsage?.monthBudget ?? null}
                        />
                        <CollapsibleOnMobile title="Gráfico: receitas e despesas por mês">
                            <MonthlyFlowChart key={`monthly-${theme}`} data={data.monthlyFlow} />
                        </CollapsibleOnMobile>
                        <CategorySpendCard data={data.categorySpend} comparedTo={data.comparison.label} />
                        <CollapsibleOnMobile title="Gráfico: entradas e saídas nos últimos 7 dias">
                            <WeeklyBudgetChart key={`weekly-${theme}`} data={data.weeklyBudget} />
                        </CollapsibleOnMobile>
                    </div>
                    <div className="flex flex-col gap-6 min-w-0">
                        <PrimaryAccountCard />
                        <BudgetUsageCard budgetUsage={data.budgetUsage} />
                        <TopExpensesCard transactions={data.topExpenses} />
                        <RecentTransactionsCard transactions={data.recentTransactions} />
                    </div>
                </div>
            </>
        );
    };

    return (
        <div className="flex flex-col gap-6 md:p-8 max-w-7xl mx-auto w-full">
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-medium text-(--color-dark)">{getGreeting(firstName)}</h1>
                <p className="text-sm text-(--color-muted)">{getMonthHeadline(isLoading || error ? null : data)}</p>
            </div>
            {renderContent()}
        </div>
    );
}
