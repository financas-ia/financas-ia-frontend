import Card from "@/components/ui/Card";
import Trend from "@/components/ui/Trend";
import type { CategorySpend } from "@/features/dashboard/utils/dashboardInsights";
import { resolveCategoryIcon } from "@/features/dashboard/utils/categoryIcon";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";

const VISIBLE = 6;

interface CategorySpendCardProps {
    data: CategorySpend[];
    comparedTo: string;
}

/** Barras ordenadas: comparar tamanhos é mais fácil que comparar fatias, e não exige uma cor por categoria. */
export default function CategorySpendCard({ data, comparedTo }: CategorySpendCardProps) {
    const total = data.reduce((sum, item) => sum + item.total, 0);
    const rest = data.slice(VISIBLE).reduce(
        (sum, item) => ({ ...sum, total: sum.total + item.total, previous: sum.previous + item.previous }),
        { category: "Demais categorias", total: 0, previous: 0 }
    );
    const rows = data.length > VISIBLE ? [...data.slice(0, VISIBLE), rest] : data;
    const largest = Math.max(0, ...rows.map((item) => item.total));

    return (
        <Card className="flex flex-col gap-4">
            <h2 className="text-lg font-medium text-(--color-dark)">Para onde foi o dinheiro</h2>
            {rows.length === 0 ? (
                <p className="text-sm text-(--color-muted) py-12 text-center">Ainda não há despesas neste mês.</p>
            ) : (
                <ul className="flex flex-col gap-4">
                    {rows.map((item) => {
                        const Icon = resolveCategoryIcon(item.category);
                        return (
                            <li key={item.category} className="flex flex-col gap-1">
                                <div className="flex flex-wrap items-center justify-between gap-x-3 text-sm">
                                    <span className="flex min-w-0 items-center gap-2 text-(--color-dark)">
                                        <Icon className="w-4 h-4 shrink-0 text-(--color-primary)" aria-hidden="true" />
                                        <span className="truncate">{item.category}</span>
                                    </span>
                                    <span className="text-(--color-dark)">
                                        {formatCurrencyBRL(item.total)}
                                        <span className="text-(--color-muted)">
                                            {" "}
                                            · {Math.round((item.total / total) * 100)}%
                                        </span>
                                    </span>
                                </div>
                                <div aria-hidden="true" className="h-2 rounded-(--radius-full) bg-(--color-surface-sunken)">
                                    <div
                                        className="animate-grow h-full rounded-(--radius-full) bg-(--color-primary)"
                                        style={{ width: `${(item.total / largest) * 100}%` }}
                                    />
                                </div>
                                <Trend current={item.total} previous={item.previous} goodWhen="down" comparedTo={comparedTo} />
                            </li>
                        );
                    })}
                </ul>
            )}
        </Card>
    );
}
