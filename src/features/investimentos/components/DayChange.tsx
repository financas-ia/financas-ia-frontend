import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { formatChange } from "@/features/investimentos/utils/market";

/** Seta e cor reforçam o sinal que já está no texto. */
export default function DayChange({ change, className = "" }: { change: number | null; className?: string }) {
    const direction = change === null || change === 0 ? 0 : Math.sign(change);
    const Icon = direction > 0 ? ArrowUpRight : direction < 0 ? ArrowDownRight : Minus;
    const tone = direction > 0 ? "text-(--color-success-text)" : direction < 0 ? "text-(--color-danger-text)" : "";

    return (
        <p className={`flex items-center gap-1 text-xs text-(--color-muted) ${className}`}>
            Variação do dia:
            {change !== null && <Icon className={`h-3.5 w-3.5 shrink-0 ${tone}`} aria-hidden="true" />}
            <span className={`font-semibold ${tone}`}>{formatChange(change)}</span>
        </p>
    );
}
