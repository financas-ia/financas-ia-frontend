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
        iconWrapperClass: "bg-amber-100",
        iconClass: "text-amber-600",
    },
    {
        key: "receitas",
        label: "Receitas",
        icon: HandCoins,
        iconWrapperClass: "bg-sky-100",
        iconClass: "text-sky-600",
    },
    {
        key: "despesas",
        label: "Despesas",
        icon: CreditCardPlus,
        iconWrapperClass: "bg-pink-100",
        iconClass: "text-pink-600",
    },
    {
        key: "economia",
        label: "Economia",
        icon: PiggyBank,
        iconWrapperClass: "bg-teal-100",
        iconClass: "text-teal-600",
    },
];

interface SummaryCardsProps {
    summary: DashboardSummary;
}

export default function SummaryCards({ summary }: SummaryCardsProps) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CARDS.map(({ key, label, icon: Icon, iconWrapperClass, iconClass }) => (
                <Card key={key} className="flex items-center gap-4">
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
