import { useNavigate } from "react-router-dom";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import ProgressBar from "@/components/ui/ProgressBar";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";
import { colorForCategory } from "@/features/dashboard/utils/dashboardCalculations";
import type { BudgetUsage, CategorySlice } from "@/features/dashboard/types/dashboard";

interface BudgetUsageCardProps {
    budgetUsage: BudgetUsage | null;
    topCategories: CategorySlice[];
}

export default function BudgetUsageCard({ budgetUsage, topCategories }: BudgetUsageCardProps) {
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
                    onClick={() => navigate("/orcamentos?tab=economia")}
                >
                    Cadastrar orçamento
                </Button>
            </Card>
        );
    }

    const isExceeded = budgetUsage.percent >= 100;

    return (
        <Card className="flex flex-col gap-3">
            <h2 className="text-lg font-medium text-(--color-dark)">Orçamento do mês</h2>

            <p className="text-sm text-(--color-muted)">
                {formatCurrencyBRL(budgetUsage.monthExpenses)} gasto de {formatCurrencyBRL(budgetUsage.monthBudget)}
            </p>

            <ProgressBar
                percent={budgetUsage.percent}
                variant={isExceeded ? "danger" : "primary"}
                aria-label="Percentual do orçamento do mês já utilizado"
                valueText={budgetUsage.percent > 100 ? `${Math.round(budgetUsage.percent)}%` : undefined}
            />

            {topCategories.length > 0 && (
                <ul className="flex flex-col gap-2 mt-1">
                    {topCategories.map((category) => (
                        <li key={category.category} className="flex items-center justify-between gap-2 text-sm">
                            <span className="flex items-center gap-2 min-w-0">
                                <span
                                    className="w-2.5 h-2.5 rounded-(--radius-full) shrink-0"
                                    style={{ backgroundColor: colorForCategory(category.category) }}
                                    aria-hidden="true"
                                />
                                <span className="text-(--color-dark) truncate">{category.category}</span>
                            </span>
                            <span className="text-(--color-muted) shrink-0">{formatCurrencyBRL(category.total)}</span>
                        </li>
                    ))}
                </ul>
            )}

            <Button
                type="button"
                variant="secondary"
                className="mt-1 self-start"
                onClick={() => navigate("/orcamentos?tab=economia")}
            >
                Ver limites por categoria
            </Button>
        </Card>
    );
}
