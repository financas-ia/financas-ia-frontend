import Card from "@/components/ui/Card";
import { formatIsoDateBR } from "@/features/dashboard/utils/dashboardCalculations";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";
import type { Transaction } from "@/features/transacoes/types/transaction";

export default function TopExpensesCard({ transactions }: { transactions: Transaction[] }) {
    return (
        <Card className="flex flex-col gap-4">
            <h2 className="text-lg font-medium text-(--color-dark)">Maiores despesas do mês</h2>
            {transactions.length === 0 ? (
                <p className="text-sm text-(--color-muted)">Nenhuma despesa neste mês.</p>
            ) : (
                <ol className="flex flex-col gap-3">
                    {transactions.map((transaction, index) => (
                        <li key={transaction.id} className="flex items-center gap-3 text-sm">
                            <span className="w-5 shrink-0 text-(--color-muted)" aria-hidden="true">
                                {index + 1}.
                            </span>
                            <span className="flex min-w-0 flex-1 flex-col">
                                <span className="truncate text-(--color-dark)">{transaction.description}</span>
                                <span className="truncate text-xs text-(--color-muted)">
                                    {transaction.categoryName} · {formatIsoDateBR(transaction.date)}
                                </span>
                            </span>
                            <span className="shrink-0 font-medium text-(--color-dark)">
                                {formatCurrencyBRL(Math.abs(transaction.amount))}
                            </span>
                        </li>
                    ))}
                </ol>
            )}
        </Card>
    );
}
