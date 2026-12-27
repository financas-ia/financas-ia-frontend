import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

interface TrendProps {
    current: number;
    previous: number;
    /** Qual direção é boa: receita que sobe é melhora; despesa que sobe é piora. */
    goodWhen: "up" | "down";
    /** Completa a frase, ex.: "que em novembro até o dia 26". */
    comparedTo: string;
}

/**
 * Variação em relação a um período anterior, com seta, percentual e texto, para
 * não depender só da cor. Sem base de comparação (anterior zero), não aparece.
 */
export default function Trend({ current, previous, goodWhen, comparedTo }: TrendProps) {
    if (previous <= 0) return null;

    const percent = Math.round(((current - previous) / previous) * 100);
    const Icon = percent > 0 ? ArrowUpRight : percent < 0 ? ArrowDownRight : Minus;
    const isGood = goodWhen === "up" ? percent > 0 : percent < 0;
    const tone =
        percent === 0
            ? "text-(--color-muted)"
            : isGood
              ? "text-(--color-success-text)"
              : "text-(--color-danger-text)";
    const text = percent === 0 ? "Igual ao" : `${Math.abs(percent)}% ${percent > 0 ? "a mais" : "a menos"}`;

    return (
        <p className="flex items-start gap-1 text-xs text-(--color-muted)">
            <Icon className={`mt-px w-3.5 h-3.5 shrink-0 ${tone}`} aria-hidden="true" />
            <span>
                <strong className={`font-semibold ${tone}`}>{text}</strong> {comparedTo}
            </span>
        </p>
    );
}
