import { Pencil, Trash2 } from "lucide-react";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { CATEGORIES } from "@/features/transacoes/services/transaction.service";
import { getCategoryIcon } from "@/lib/icons";
import { formatCurrencyBRL, formatDateBR } from "@/features/transacoes/utils/format";
import type { Transaction } from "@/features/transacoes/types/transaction";

interface TransactionsListProps {
    transactions: Transaction[];
    onEdit: (transaction: Transaction) => void;
    onDelete: (transaction: Transaction) => void;
}

function getCategory(categoryId: string) {
    return CATEGORIES.find((category) => category.id === categoryId);
}

function AmountLabel({ transaction }: { transaction: Transaction }) {
    const isReceita = transaction.type === "receita";
    return (
        <span className={isReceita ? "text-(--color-success)" : "text-(--color-danger)"}>
            {isReceita ? "+ " : "− "}
            {formatCurrencyBRL(transaction.amount)}
        </span>
    );
}

export default function TransactionsList({ transactions, onEdit, onDelete }: TransactionsListProps) {
    return (
        <>
            {/* Desktop: tabela semântica */}
            <Card className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-(--color-dark)/10">
                            <th scope="col" className="py-2 pr-4 text-sm text-(--color-muted) font-medium">Categoria</th>
                            <th scope="col" className="py-2 pr-4 text-sm text-(--color-muted) font-medium">Descrição</th>
                            <th scope="col" className="py-2 pr-4 text-sm text-(--color-muted) font-medium">Data</th>
                            <th scope="col" className="py-2 pr-4 text-sm text-(--color-muted) font-medium">Valor</th>
                            <th scope="col" className="py-2 pr-4 text-sm text-(--color-muted) font-medium">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transactions.map((transaction) => {
                            const category = getCategory(transaction.categoryId);
                            const CategoryIcon = getCategoryIcon(category?.icon ?? "tag");
                            return (
                                <tr key={transaction.id} className="group border-b border-(--color-dark)/5 last:border-0 hover:bg-(--color-background)/40">
                                    <td className="py-3 pr-4">
                                        <span className="inline-flex items-center gap-2">
                                            <CategoryIcon className="w-4 h-4 text-(--color-primary)" aria-hidden="true" />
                                            {category?.label ?? "Outros"}
                                        </span>
                                    </td>
                                    <td className="py-3 pr-4">{transaction.description}</td>
                                    <td className="py-3 pr-4">{formatDateBR(transaction.date)}</td>
                                    <td className="py-3 pr-4 font-medium">
                                        <AmountLabel transaction={transaction} />
                                    </td>
                                    <td className="py-3 pr-4">
                                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                                            <button
                                                type="button"
                                                aria-label={`Editar lançamento ${transaction.description}`}
                                                onClick={() => onEdit(transaction)}
                                                className="flex items-center justify-center w-9 h-9 rounded-(--radius-md) hover:bg-(--color-background) focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
                                            >
                                                <Pencil className="w-4 h-4 text-(--color-dark)" aria-hidden="true" />
                                            </button>
                                            <button
                                                type="button"
                                                aria-label={`Excluir lançamento ${transaction.description}`}
                                                onClick={() => onDelete(transaction)}
                                                className="flex items-center justify-center w-9 h-9 rounded-(--radius-md) hover:bg-(--color-background) focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
                                            >
                                                <Trash2 className="w-4 h-4 text-(--color-danger)" aria-hidden="true" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </Card>

            {/* Mobile: cards empilhados */}
            <div className="flex flex-col gap-3 lg:hidden">
                {transactions.map((transaction) => {
                    const category = getCategory(transaction.categoryId);
                    const CategoryIcon = getCategoryIcon(category?.icon ?? "tag");
                    return (
                        <Card key={transaction.id} className="flex flex-col gap-2">
                            <div className="flex items-center justify-between gap-3">
                                <span className="inline-flex items-center gap-2 font-medium text-(--color-dark)">
                                    <CategoryIcon className="w-4 h-4 text-(--color-primary) shrink-0" aria-hidden="true" />
                                    {transaction.description}
                                </span>
                                <AmountLabel transaction={transaction} />
                            </div>
                            <div className="flex items-center justify-between gap-3">
                                <Badge variant="default">{category?.label ?? "Outros"}</Badge>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-(--color-muted)">{formatDateBR(transaction.date)}</span>
                                    <button
                                        type="button"
                                        aria-label={`Editar lançamento ${transaction.description}`}
                                        onClick={() => onEdit(transaction)}
                                        className="flex items-center justify-center min-w-11 min-h-11 rounded-(--radius-md) hover:bg-(--color-background) focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
                                    >
                                        <Pencil className="w-4 h-4 text-(--color-dark)" aria-hidden="true" />
                                    </button>
                                    <button
                                        type="button"
                                        aria-label={`Excluir lançamento ${transaction.description}`}
                                        onClick={() => onDelete(transaction)}
                                        className="flex items-center justify-center min-w-11 min-h-11 rounded-(--radius-md) hover:bg-(--color-background) focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
                                    >
                                        <Trash2 className="w-4 h-4 text-(--color-danger)" aria-hidden="true" />
                                    </button>
                                </div>
                            </div>
                        </Card>
                    );
                })}
            </div>
        </>
    );
}
