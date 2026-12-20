import { TrendingUp, UserCheck, Users } from "lucide-react";
import Card from "@/components/ui/Card";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";

interface AdminStatsCardsProps {
    totalUsers: number;
    activeUsersLast30Days: number;
    movedVolume: number;
}

interface StatCardConfig {
    key: string;
    label: string;
    value: string;
    icon: typeof Users;
    tone: "primary" | "success";
}

export default function AdminStatsCards({ totalUsers, activeUsersLast30Days, movedVolume }: AdminStatsCardsProps) {
    const cards: StatCardConfig[] = [
        {
            key: "total-users",
            label: "Total de Usuários",
            value: String(totalUsers),
            icon: Users,
            tone: "primary",
        },
        {
            key: "active-users",
            label: "Usuários Ativos (30d)",
            value: String(activeUsersLast30Days),
            icon: UserCheck,
            tone: "success",
        },
        {
            key: "moved-volume",
            label: "Volume Movimentado",
            value: formatCurrencyBRL(movedVolume),
            icon: TrendingUp,
            tone: "primary",
        },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cards.map(({ key, label, value, icon: Icon, tone }) => (
                <Card key={key} className="flex items-center gap-4">
                    <div
                        className={`flex items-center justify-center w-11 h-11 rounded-(--radius-md) shrink-0 ${
                            tone === "success" ? "bg-(--color-success)/15" : "bg-(--color-primary)/15"
                        }`}
                    >
                        <Icon
                            className={`w-5 h-5 ${tone === "success" ? "text-(--color-success)" : "text-(--color-primary)"}`}
                            aria-hidden="true"
                        />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm text-(--color-muted)">{label}</span>
                        <span className="text-xl font-medium text-(--color-dark)">{value}</span>
                    </div>
                </Card>
            ))}
        </div>
    );
}
