import { Link } from "react-router-dom";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";
import { formatIsoDateBR, isCredit } from "@/features/dashboard/utils/dashboardCalculations";
import { resolveCategoryIcon } from "@/features/dashboard/utils/categoryIcon";
import type { TransactionApiDTO } from "@/features/dashboard/types/dashboard";

interface RecentTransactionsCardProps {
    transactions: TransactionApiDTO[];
}

export default function RecentTransactionsCard({ transactions }: RecentTransactionsCardProps) {
    return (
        <Card className="flex flex-col gap-4">
            <h2 className="text-lg font-medium text-(--color-dark)">Últimas transações</h2>

            {transactions.length === 0 ? (
                <p className="text-sm text-(--color-muted)">Nenhum lançamento recente.</p>
            ) : (
                <ul className="flex flex-col gap-3">
                    {transactions.map((transaction) => {
                        const CategoryIcon = resolveCategoryIcon(transaction.category);
                        const credit = isCredit(transaction);
                        return (
                            <li key={transaction.id} className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <span className="flex items-center justify-center w-9 h-9 rounded-(--radius-md) bg-(--color-primary)/10 shrink-0">
                                        <CategoryIcon className="w-4 h-4 text-(--color-primary)" aria-hidden="true" />
                                    </span>
                                    <div className="flex flex-col min-w-0">
                                        <span className="text-sm font-medium text-(--color-dark) truncate">{transaction.description}</span>
                                        <span className="text-xs text-(--color-muted)">
                                            {transaction.category} · {formatIsoDateBR(transaction.date)}
                                        </span>
                                    </div>
                                </div>
                                <Badge variant={credit ? "success" : "danger"} className="whitespace-nowrap shrink-0">
                                    {credit ? "+ " : "− "}
                                    {formatCurrencyBRL(transaction.amount)}
                                </Badge>
                            </li>
                        );
                    })}
                </ul>
            )}

            <Link
                to="/transacoes"
                className="self-start text-sm font-medium text-(--color-primary) hover:underline"
            >
                Ver todas as transações →
            </Link>
        </Card>
    );
}
