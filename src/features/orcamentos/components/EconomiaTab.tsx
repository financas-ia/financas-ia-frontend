import SavingsGoalsSection from "@/features/orcamentos/components/SavingsGoalsSection";
import CategoryLimitsSection from "@/features/orcamentos/components/CategoryLimitsSection";

export default function EconomiaTab() {
    return (
        <div className="flex flex-col gap-6">
            <SavingsGoalsSection />
            <CategoryLimitsSection />
        </div>
    );
}
