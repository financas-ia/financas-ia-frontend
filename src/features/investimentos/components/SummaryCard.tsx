import Card from "@/components/ui/Card";
import type { PortfolioSummary } from "@/features/investimentos/services/portfolio.service";
import { formatDateTime, formatPercent, typeLabel } from "@/features/investimentos/utils/portfolio";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";

/** Total importado e a divisão por tipo. */
export default function SummaryCard({ summary }: { summary: PortfolioSummary }) {
    return (
        <Card className="flex flex-col gap-4">
            <div>
                <h2 className="text-sm text-(--color-muted)">Total na carteira</h2>
                <p className="text-3xl font-medium text-(--color-dark)">{formatCurrencyBRL(summary.total)}</p>
                {summary.updatedAt && (
                    <p className="text-xs text-(--color-muted)">Atualizado em {formatDateTime(summary.updatedAt)}</p>
                )}
            </div>
            <ul aria-label="Divisão por tipo" className="flex flex-col gap-3">
                {summary.byType.map(({ type, amount, percent }) => (
                    <li key={type} className="flex flex-col gap-1">
                        <div className="flex flex-wrap justify-between gap-x-3 text-sm text-(--color-dark)">
                            <span>{typeLabel(type)}</span>
                            <span>
                                {formatCurrencyBRL(amount)} · {formatPercent(percent)}
                            </span>
                        </div>
                        <div aria-hidden="true" className="h-2 rounded-full bg-(--color-background)">
                            <div className="h-full rounded-full bg-(--color-primary)" style={{ width: `${Math.min(percent, 100)}%` }} />
                        </div>
                    </li>
                ))}
            </ul>
        </Card>
    );
}
