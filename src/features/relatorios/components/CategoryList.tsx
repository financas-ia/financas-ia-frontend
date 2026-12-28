import Card from "@/components/ui/Card";
import type { ReportCategory } from "@/features/relatorios/services/report.service";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";

interface CategoryListProps {
    title: string;
    categories: ReportCategory[];
    total: number;
    emptyText: string;
    barClassName: string;
    /** Zero ou negativo; só existe nos gastos. */
    refundAdjustment?: number;
}

const formatPercent = (value: number) => `${value.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%`;

export default function CategoryList({
    title,
    categories,
    total,
    emptyText,
    barClassName,
    refundAdjustment = 0,
}: CategoryListProps) {
    return (
        <Card className="flex flex-col gap-4 min-w-0">
            <h2 className="text-lg font-medium text-(--color-dark)">{title}</h2>
            {categories.length === 0 && refundAdjustment === 0 ? (
                <p className="text-sm text-(--color-muted)">{emptyText}</p>
            ) : (
                <>
                    <ul className="flex flex-col gap-3">
                        {categories.map((category) => (
                            <li key={category.categoryId} className="flex flex-col gap-1">
                                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                                    <span className="min-w-0 break-words text-(--color-dark)">
                                        {category.categoryName}
                                    </span>
                                    <span className="ml-auto text-(--color-dark)">
                                        {formatCurrencyBRL(category.total)}{" "}
                                        <span className="text-sm text-(--color-muted)">
                                            ({formatPercent(category.percentage)})
                                        </span>
                                    </span>
                                </div>
                                <div aria-hidden="true" className="h-1.5 rounded-(--radius-full) bg-(--color-border)">
                                    <div
                                        className={`h-full rounded-(--radius-full) ${barClassName}`}
                                        style={{ width: `${Math.min(Math.max(category.percentage, 0), 100)}%` }}
                                    />
                                </div>
                            </li>
                        ))}
                    </ul>
                    <dl className="flex flex-col gap-1 border-t border-(--color-border) pt-3">
                        {refundAdjustment !== 0 && (
                            <div className="flex flex-wrap justify-between gap-x-3 text-(--color-muted)">
                                <dt>Estornos em outras categorias</dt>
                                <dd className="ml-auto">{formatCurrencyBRL(refundAdjustment)}</dd>
                            </div>
                        )}
                        <div className="flex flex-wrap justify-between gap-x-3 font-medium text-(--color-dark)">
                            <dt>Total</dt>
                            <dd className="ml-auto">{formatCurrencyBRL(total)}</dd>
                        </div>
                    </dl>
                </>
            )}
        </Card>
    );
}
