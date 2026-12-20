import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import ProgressBar from "@/components/ui/ProgressBar";
import { getCategoryIcon } from "@/lib/icons";
import { CATEGORIES } from "@/features/transacoes/services/transaction.service";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";
import type { CategoryLimit } from "@/features/orcamentos/types/categoryLimit";

interface CategoryLimitCardProps {
    limit: CategoryLimit;
    onEdit: (limit: CategoryLimit) => void;
}

export default function CategoryLimitCard({ limit, onEdit }: CategoryLimitCardProps) {
    const category = CATEGORIES.find((item) => item.id === limit.categoryId);
    const percent = limit.limitAmount > 0 ? (limit.currentSpent / limit.limitAmount) * 100 : 0;
    const isExceeded = percent >= 100;

    return (
        <Card className="flex flex-col gap-3 min-h-[180px]">
            <div className="flex items-center gap-2">
                {[category?.icon ?? "tag"].map((iconName) => {
                    const Icon = getCategoryIcon(iconName);
                    return <Icon key={iconName} className="w-5 h-5 text-(--color-primary) shrink-0" aria-hidden="true" />;
                })}
                <h3 className="text-base font-medium text-(--color-dark) truncate">{category?.label ?? "Outros"}</h3>
            </div>

            <div className="flex items-baseline gap-2">
                <span className="text-lg font-medium text-(--color-dark)">{formatCurrencyBRL(limit.currentSpent)}</span>
                <span className="text-sm text-(--color-muted)">/ {formatCurrencyBRL(limit.limitAmount)}</span>
            </div>

            <div className="flex flex-col gap-2">
                <ProgressBar
                    percent={percent}
                    variant={isExceeded ? "danger" : "primary"}
                    aria-label={`Gasto no limite de ${category?.label ?? "Outros"}`}
                    valueText={percent > 100 ? `${Math.round(percent)}%` : undefined}
                />
                {isExceeded && (
                    <Badge variant="danger" className="self-start">
                        Limite ultrapassado
                    </Badge>
                )}
            </div>

            <Button type="button" variant="secondary" onClick={() => onEdit(limit)} className="mt-auto">
                Editar limite
            </Button>
        </Card>
    );
}
