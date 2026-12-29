import Card from "@/components/ui/Card";
import SliceBars from "@/features/investimentos/components/SliceBars";
import type { PortfolioSummary } from "@/features/investimentos/services/portfolio.service";
import { GROUPING_NOTE, formatDateTime, typeLabel } from "@/features/investimentos/utils/portfolio";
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
            <SliceBars
                label="Divisão por tipo"
                items={summary.byType.map((item) => ({ ...item, label: typeLabel(item.type) }))}
            />
            <p className="text-xs text-(--color-muted)">{GROUPING_NOTE}</p>
        </Card>
    );
}
