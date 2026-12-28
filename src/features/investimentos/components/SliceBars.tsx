import { formatPercent } from "@/features/investimentos/utils/portfolio";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";

interface SliceBarsProps {
    label: string;
    items: { label: string; amount: number; percent: number }[];
}

/** Uma barra por item, com valor e percentual em texto. Não supõe que os itens somem 100%. */
export default function SliceBars({ label, items }: SliceBarsProps) {
    return (
        <ul aria-label={label} className="flex flex-col gap-3">
            {items.map((item, index) => (
                <li key={`${index}-${item.label}`} className="flex flex-col gap-1">
                    <div className="flex flex-wrap justify-between gap-x-3 text-sm text-(--color-dark)">
                        <span className="min-w-0 break-words">{item.label}</span>
                        <span>
                            {formatCurrencyBRL(item.amount)} · {formatPercent(item.percent)}
                        </span>
                    </div>
                    <div aria-hidden="true" className="h-2 rounded-full bg-(--color-background)">
                        <div className="h-full rounded-full bg-(--color-primary)" style={{ width: `${Math.min(item.percent, 100)}%` }} />
                    </div>
                </li>
            ))}
        </ul>
    );
}
