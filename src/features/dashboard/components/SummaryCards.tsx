import { CreditCardPlus, HandCoins, PiggyBank, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Card from "@/components/ui/Card";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";
import type { DashboardSummary } from "@/features/dashboard/types/dashboard";

interface SummaryCardConfig {
    key: keyof DashboardSummary;
    label: string;
    icon: LucideIcon;
    iconWrapperClass: string;
    iconClass: string;
}

const CARDS: SummaryCardConfig[] = [
    {
        key: "saldoAtual",
        label: "Saldo Atual",
        icon: Wallet,
        iconWrapperClass: "bg-(--color-surface-sunken)",
        iconClass: "text-(--color-primary)",
    },
    {
        key: "receitas",
        label: "Receitas",
        icon: HandCoins,
        iconWrapperClass: "bg-(--color-success)/15",
        iconClass: "text-(--color-success-text)",
    },
    {
        key: "despesas",
        label: "Despesas",
        icon: CreditCardPlus,
        iconWrapperClass: "bg-(--color-danger)/15",
        iconClass: "text-(--color-danger-text)",
    },
    {
        key: "economia",
        label: "Economia",
        icon: PiggyBank,
        iconWrapperClass: "bg-(--color-primary)/15",
        iconClass: "text-(--color-primary)",
    },
];

interface SummaryCardsProps {
    summary: DashboardSummary;
}

export default function SummaryCards({ summary }: SummaryCardsProps) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CARDS.map(({ key, label, icon: Icon, iconWrapperClass, iconClass }) => (
                <Card key={key} className="flex items-center gap-4 shadow-(--shadow-flat)">
                    <span className={`flex items-center justify-center w-11 h-11 rounded-(--radius-md) shrink-0 ${iconWrapperClass}`}>
                        <Icon className={`w-5 h-5 ${iconClass}`} aria-hidden="true" />
                    </span>
                    <div className="flex flex-col">
                        <span className="text-sm text-(--color-muted)">{label}</span>
                        <span className="text-xl font-bold text-(--color-dark)">{formatCurrencyBRL(summary[key])}</span>
                    </div>
                </Card>
            ))}
        </div>
    );
}
