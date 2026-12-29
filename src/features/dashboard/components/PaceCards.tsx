import { CircleAlert, CircleCheck } from "lucide-react";
import Card from "@/components/ui/Card";
import { buildSpendingPace } from "@/features/dashboard/utils/dashboardInsights";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";

interface PaceCardsProps {
    spentToDate: number;
    budget: number | null;
}

export default function PaceCards({ spentToDate, budget }: PaceCardsProps) {
    const { dailyAverage, projection } = buildSpendingPace(spentToDate);
    const isAbove = budget !== null && projection > budget;
    const Icon = isAbove ? CircleAlert : CircleCheck;

    if (spentToDate <= 0) return null;

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card level="quiet" className="flex flex-col gap-1">
                <span className="text-sm text-(--color-muted)">Gasto médio por dia</span>
                <span className="text-xl font-medium text-(--color-dark)">{formatCurrencyBRL(dailyAverage)}</span>
                <span className="text-xs text-(--color-muted)">Média deste mês até hoje.</span>
            </Card>
            <Card level="quiet" className="flex flex-col gap-1">
                <span className="text-sm text-(--color-muted)">Se o ritmo continuar, o mês fecha em</span>
                <span className="text-xl font-medium text-(--color-dark)">{formatCurrencyBRL(projection)}</span>
                {budget !== null ? (
                    <span
                        className={`flex items-center gap-1 text-xs ${isAbove ? "text-(--color-warning-text)" : "text-(--color-success-text)"}`}
                    >
                        <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        {isAbove
                            ? `${formatCurrencyBRL(projection - budget)} acima do orçamento`
                            : "Dentro do orçamento"}
                    </span>
                ) : (
                    <span className="text-xs text-(--color-muted)">Estimativa simples pela média diária.</span>
                )}
            </Card>
        </div>
    );
}
