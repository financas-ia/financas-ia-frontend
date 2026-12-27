import { CircleAlert, CircleCheck } from "lucide-react";
import ProgressBar from "@/components/ui/ProgressBar";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";

interface BudgetProgressProps {
    spent: number;
    budget: number;
}

/** Situação do orçamento em cor, ícone e texto, para não depender só da cor. */
function describe(percent: number) {
    if (percent > 100) {
        return { text: "Orçamento estourado", tone: "text-(--color-danger-text)", variant: "danger" as const, Icon: CircleAlert };
    }
    if (percent >= 80) {
        return { text: "Perto do limite", tone: "text-(--color-warning-text)", variant: "warning" as const, Icon: CircleAlert };
    }
    return { text: "Dentro do orçamento", tone: "text-(--color-success-text)", variant: "success" as const, Icon: CircleCheck };
}

export default function BudgetProgress({ spent, budget }: BudgetProgressProps) {
    const percent = budget > 0 ? (spent / budget) * 100 : 0;
    const { text, tone, variant, Icon } = describe(percent);
    const difference = formatCurrencyBRL(Math.abs(budget - spent));

    return (
        <div className="flex flex-col gap-2">
            <p className={`flex items-center gap-1.5 text-sm font-medium ${tone}`}>
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                {text}
            </p>
            <ProgressBar
                percent={percent}
                variant={variant}
                aria-label="Percentual do orçamento do mês já utilizado"
                valueText={percent > 100 ? `${Math.round(percent)}%` : undefined}
            />
            <p className="text-sm text-(--color-muted)">
                {formatCurrencyBRL(spent)} de {formatCurrencyBRL(budget)} usados ({Math.round(percent)}%).{" "}
                {spent > budget ? `${difference} acima.` : `Restam ${difference}.`}
            </p>
        </div>
    );
}
