import { useDashboard } from "@/features/dashboard/hooks/useDashboard";
import SummaryCards from "@/features/dashboard/components/SummaryCards";
import RecentTransactionsCard from "@/features/dashboard/components/RecentTransactionsCard";
import MonthlyRevenueChart from "@/features/dashboard/components/MonthlyRevenueChart";
import WeeklyBudgetChart from "@/features/dashboard/components/WeeklyBudgetChart";
import CategoryDonutChart from "@/features/dashboard/components/CategoryDonutChart";
import DashboardSkeleton from "@/features/dashboard/components/DashboardSkeleton";
import DashboardErrorState from "@/features/dashboard/components/DashboardErrorState";
import DashboardEmptyState from "@/features/dashboard/components/DashboardEmptyState";

export default function DashboardPage() {
    const { data, isLoading, error, refetch } = useDashboard();

    const renderContent = () => {
        if (isLoading) return <DashboardSkeleton />;
        if (error) return <DashboardErrorState onRetry={refetch} />;
        if (!data || !data.hasAnyData) return <DashboardEmptyState />;

        return (
            <>
                <SummaryCards summary={data.summary} />
                <RecentTransactionsCard transactions={data.recentTransactions} />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <MonthlyRevenueChart data={data.monthlyRevenue} />
                    <WeeklyBudgetChart data={data.weeklyBudget} />
                </div>
                <CategoryDonutChart data={data.categoryBreakdown} />
            </>
        );
    };

    return (
        <div className="flex flex-col gap-6 p-4 md:p-8 max-w-5xl mx-auto w-full">
            <h1 className="text-2xl font-medium text-(--color-dark)">Dashboard</h1>
            {renderContent()}
        </div>
    );
}
