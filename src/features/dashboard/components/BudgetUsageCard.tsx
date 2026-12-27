import { useNavigate } from "react-router-dom";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import BudgetProgress from "@/components/ui/BudgetProgress";
import type { BudgetUsage } from "@/features/dashboard/types/dashboard";

interface BudgetUsageCardProps {
    budgetUsage: BudgetUsage | null;
}

export default function BudgetUsageCard({ budgetUsage }: BudgetUsageCardProps) {
    const navigate = useNavigate();

    if (budgetUsage === null) {
        return (
            <Card className="flex flex-col gap-3">
                <h2 className="text-lg font-medium text-(--color-dark)">Orçamento do mês</h2>
                <p className="text-sm text-(--color-muted)">
                    Você ainda não cadastrou um orçamento para este mês.
                </p>
                <Button
                    type="button"
                    variant="secondary"
                    className="self-start"
                    onClick={() => navigate("/orcamentos")}
                >
                    Cadastrar orçamento
                </Button>
            </Card>
        );
    }

    return (
        <Card className="flex flex-col gap-3">
            <h2 className="text-lg font-medium text-(--color-dark)">Orçamento do mês</h2>

            <BudgetProgress spent={budgetUsage.monthExpenses} budget={budgetUsage.monthBudget} />

            <Button type="button" variant="secondary" className="mt-1 self-start" onClick={() => navigate("/orcamentos")}>
                Ajustar orçamento
            </Button>
        </Card>
    );
}
