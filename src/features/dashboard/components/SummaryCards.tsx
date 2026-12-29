import { CircleAlert, CreditCardPlus, HandCoins, PiggyBank, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import Card from "@/components/ui/Card";
import Trend from "@/components/ui/Trend";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";
import type { Comparison } from "@/features/dashboard/utils/dashboardInsights";
import type { BudgetUsage, DashboardSummary } from "@/features/dashboard/types/dashboard";

interface SummaryCardsProps {
    summary: DashboardSummary;
    comparison: Comparison;
    budgetUsage: BudgetUsage | null;
    /** Abre a lista por trás de Receitas ou de Despesas. */
    onShowMovements: (kind: "INCOME" | "EXPENSE") => void;
}

interface CardContent {
    label: string;
    value: string;
    icon: LucideIcon;
    iconClass: string;
    valueClass?: string;
    hero?: boolean;
    /** Posição quando há mais de uma coluna. */
    layout?: string;
    detail: ReactNode;
    movements?: "INCOME" | "EXPENSE";
}

function hint(text: string) {
    return <p className="text-xs text-(--color-muted)">{text}</p>;
}

/** O quarto cartão depende de haver orçamento: sem ele, repetiria o saldo. */
function savingsCard(summary: DashboardSummary, budgetUsage: BudgetUsage | null): CardContent {
    const base = { icon: PiggyBank, iconClass: "bg-(--color-primary)/15 text-(--color-primary)" };
    if (budgetUsage) {
        const isOver = summary.economia < 0;
        return {
            ...base,
            label: isOver ? "Acima do orçamento" : "Resta do orçamento",
            value: formatCurrencyBRL(Math.abs(summary.economia)),
            valueClass: isOver ? "text-(--color-danger-text)" : undefined,
            detail: hint(`Orçamento de ${formatCurrencyBRL(budgetUsage.monthBudget)}`),
        };
    }
    const rate = summary.receitas > 0 ? Math.round((summary.saldoAtual / summary.receitas) * 100) : null;
    return {
        ...base,
        label: "Quanto você guardou",
        value: rate === null ? "—" : `${Math.max(rate, 0)}%`,
        detail: hint(rate === null ? "Sem receitas neste mês." : "Parte das receitas do mês que não foi gasta."),
    };
}

export default function SummaryCards({ summary, comparison, budgetUsage, onShowMovements }: SummaryCardsProps) {
    const isNegative = summary.saldoAtual < 0;
    const cards: CardContent[] = [
        {
            label: "Saldo do mês",
            value: formatCurrencyBRL(summary.saldoAtual),
            icon: Wallet,
            iconClass: "bg-white/15 text-white",
            hero: true,
            layout: "@[19rem]:col-span-2 @2xl:col-span-1",
            // Sobre o fundo de destaque, o aviso vem em texto e ícone, não em vermelho.
            detail: (
                <p className="flex items-center gap-1 text-xs text-white/85">
                    {isNegative && <CircleAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                    {isNegative ? "Você gastou mais do que recebeu." : "Receitas menos despesas."}
                </p>
            ),
        },
        {
            label: "Receitas",
            movements: "INCOME",
            // Em largura média, desce para baixo de saldo e resta.
            layout: "@2xl:order-1 @5xl:order-none",
            value: formatCurrencyBRL(summary.receitas),
            icon: HandCoins,
            iconClass: "bg-(--color-success)/15 text-(--color-success-text)",
            detail: (
                <Trend
                    current={comparison.current.receitas}
                    previous={comparison.previous.receitas}
                    goodWhen="up"
                    comparedTo={comparison.label}
                />
            ),
        },
        {
            label: "Despesas",
            movements: "EXPENSE",
            // Em largura média, desce para baixo de saldo e resta.
            layout: "@2xl:order-1 @5xl:order-none",
            value: formatCurrencyBRL(summary.despesas),
            icon: CreditCardPlus,
            iconClass: "bg-(--color-danger)/15 text-(--color-danger-text)",
            detail: (
                <Trend
                    current={comparison.current.despesas}
                    previous={comparison.previous.despesas}
                    goodWhen="down"
                    comparedTo={comparison.label}
                />
            ),
        },
        { ...savingsCard(summary, budgetUsage), layout: "@[19rem]:col-span-2 @2xl:col-span-1" },
    ];

    return (
        // As colunas seguem a largura da área de conteúdo, não a da janela: o menu lateral ocupa parte dela.
        <div className="@container">
            <div className="grid grid-cols-1 gap-4 @[19rem]:grid-cols-2 @5xl:grid-cols-4">
                {cards.map(({ label, value, icon: Icon, iconClass, valueClass, detail, hero, layout, movements }) => (
                    <Card
                        key={label}
                        level={hero ? "hero" : "default"}
                        className={`relative flex min-w-0 flex-col gap-2 ${layout ?? ""}`}
                    >
                        <div className="flex items-center gap-3">
                            <span className={`flex items-center justify-center w-10 h-10 rounded-(--radius-md) shrink-0 ${iconClass}`}>
                                <Icon className="w-5 h-5" aria-hidden="true" />
                            </span>
                            <span className={`text-sm ${hero ? "text-white/85" : "text-(--color-muted)"}`}>{label}</span>
                        </div>
                        <span
                            className={`font-medium wrap-anywhere ${hero ? "text-4xl" : `text-xl ${valueClass ?? "text-(--color-dark)"}`}`}
                        >
                            {value}
                        </span>
                        {detail}
                        {movements && (
                            // O alvo de toque cobre o cartão inteiro.
                            <button
                                type="button"
                                aria-label={`Ver lançamentos de ${label.toLowerCase()}`}
                                onClick={() => onShowMovements(movements)}
                                className="self-start text-xs font-medium text-(--color-primary) underline after:absolute after:inset-0 after:rounded-(--radius-md) focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-(--color-primary)"
                            >
                                Ver lançamentos
                            </button>
                        )}
                    </Card>
                ))}
            </div>
        </div>
    );
}
