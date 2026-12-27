import { ChevronDown } from "lucide-react";
import Card from "@/components/ui/Card";
import type { Position } from "@/features/investimentos/services/portfolio.service";
import { formatProfit, positionDetails, typeLabel } from "@/features/investimentos/utils/portfolio";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";

/** Posição recolhida com saldo e rendimento; o detalhe abre pelo próprio cartão. */
export default function PositionItem({ position }: { position: Position }) {
    const { name, type, balance, amountProfit } = position;
    const profitTone = !amountProfit
        ? "text-(--color-muted)"
        : amountProfit > 0
          ? "text-(--color-success-text)"
          : "text-(--color-danger-text)";

    return (
        <li>
            <Card className="!p-0">
                <details className="group">
                    <summary className="flex cursor-pointer list-none items-center gap-3 rounded-(--radius-md) p-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary) [&::-webkit-details-marker]:hidden">
                        <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                            <span className="min-w-0 sm:flex-1">
                                <span className="block break-words text-sm font-medium text-(--color-dark)">{name}</span>
                                <span className="block text-xs text-(--color-muted)">{typeLabel(type)}</span>
                            </span>
                            <span className="sm:shrink-0 sm:text-right">
                                <span className="block text-sm font-medium text-(--color-dark)">{formatCurrencyBRL(balance)}</span>
                                <span className={`block text-xs ${profitTone}`}>
                                    <span className="sr-only">Rendimento: </span>
                                    {formatProfit(amountProfit)}
                                </span>
                            </span>
                        </span>
                        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-(--color-muted) group-open:rotate-180" />
                    </summary>
                    <dl className="grid grid-cols-1 gap-3 border-t border-(--color-border) p-4 sm:grid-cols-2">
                        {positionDetails(position).map(({ label, value }) => (
                            <div key={label} className="min-w-0">
                                <dt className="text-xs text-(--color-muted)">{label}</dt>
                                <dd className="break-words text-sm text-(--color-dark)">{value}</dd>
                            </div>
                        ))}
                    </dl>
                </details>
            </Card>
        </li>
    );
}
