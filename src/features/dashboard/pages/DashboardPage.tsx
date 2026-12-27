import { useDashboard } from "@/features/dashboard/hooks/useDashboard";
import SummaryCards from "@/features/dashboard/components/SummaryCards";
import RecentTransactionsCard from "@/features/dashboard/components/RecentTransactionsCard";
import MonthlyRevenueChart from "@/features/dashboard/components/MonthlyRevenueChart";
import WeeklyBudgetChart from "@/features/dashboard/components/WeeklyBudgetChart";
import CategoryDonutChart from "@/features/dashboard/components/CategoryDonutChart";
import PrimaryAccountCard from "@/features/dashboard/components/PrimaryAccountCard";
import BudgetUsageCard from "@/features/dashboard/components/BudgetUsageCard";
import DashboardSkeleton from "@/features/dashboard/components/DashboardSkeleton";
import DashboardErrorState from "@/features/dashboard/components/DashboardErrorState";
import DashboardEmptyState from "@/features/dashboard/components/DashboardEmptyState";
import { getGreeting, getMonthHeadline } from "@/features/dashboard/utils/greeting";
import { getCurrentUser } from "@/lib/auth";
import { useTheme } from "@/hooks/useTheme";

const TOP_CATEGORIES_COUNT = 3;

export default function DashboardPage() {
    const { data, isLoading, error, refetch } = useDashboard();
    const { theme } = useTheme();
    const firstName = getCurrentUser()?.name.split(" ")[0] ?? "";

    const renderContent = () => {
        if (isLoading) return <DashboardSkeleton />;
        if (error) return <DashboardErrorState onRetry={refetch} />;
        if (!data || !data.hasAnyData) return <DashboardEmptyState />;

        return (
            <>
                <SummaryCards summary={data.summary} />
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 flex flex-col gap-6">
                        <RecentTransactionsCard transactions={data.recentTransactions} />
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <MonthlyRevenueChart key={`monthly-${theme}`} data={data.monthlyRevenue} />
                            <WeeklyBudgetChart key={`weekly-${theme}`} data={data.weeklyBudget} />
                        </div>
                        <CategoryDonutChart key={`donut-${theme}`} data={data.categoryBreakdown} />
                    </div>
                    <div className="flex flex-col gap-6">
                        <PrimaryAccountCard />
                        <BudgetUsageCard
                            budgetUsage={data.budgetUsage}
                            topCategories={data.categoryBreakdown.slice(0, TOP_CATEGORIES_COUNT)}
                        />
                    </div>
                </div>
            </>
        );
    };

    return (
        <div className="flex flex-col gap-6 p-4 md:p-8 max-w-7xl mx-auto w-full">
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-medium text-(--color-dark)">{getGreeting(firstName)}</h1>
                <p className="text-sm text-(--color-muted)">{getMonthHeadline(isLoading || error ? null : data)}</p>
            </div>
            {renderContent()}
        </div>
    );
}
