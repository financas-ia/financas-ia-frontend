import { Pencil, Trash2 } from "lucide-react";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Tooltip from "@/components/ui/Tooltip";
import { getCategoryIcon } from "@/lib/icons";
import { formatCurrencyBRL, formatDateBR } from "@/features/transacoes/utils/format";
import type { Category, Transaction } from "@/features/transacoes/types/transaction";

interface TransactionsListProps {
    transactions: Transaction[];
    categories: Category[];
    onEdit: (transaction: Transaction) => void;
    onDelete: (transaction: Transaction) => void;
}

function resolveCategoryIconName(categories: Category[], categoryId: string): string {
    return categories.find((category) => category.id === categoryId)?.icon ?? "tag";
}

const PLUGGY_DELETE_DISABLED_TITLE = "Lançamentos importados automaticamente não podem ser excluídos.";

function AmountLabel({ transaction }: { transaction: Transaction }) {
    const isReceita = transaction.type === "CREDIT";
    return (
        <Badge variant={isReceita ? "success" : "danger"} className="whitespace-nowrap">
            {isReceita ? "+ " : "− "}
            {formatCurrencyBRL(Math.abs(transaction.amount))}
        </Badge>
    );
}

function RuleBadge({ transaction }: { transaction: Transaction }) {
    if (!transaction.categoryByRule) return null;
    return (
        <Badge variant="default" className="whitespace-nowrap">
            <span className="sr-only">Categorizado </span>
            por regra
        </Badge>
    );
}

function DeleteButton({ transaction, onDelete }: { transaction: Transaction; onDelete: (transaction: Transaction) => void }) {
    const isPluggy = transaction.source === "PLUGGY";

    const button = (
        <button
            type="button"
            aria-label={`Excluir lançamento ${transaction.description}`}
            aria-description={isPluggy ? PLUGGY_DELETE_DISABLED_TITLE : undefined}
            disabled={isPluggy}
            onClick={() => onDelete(transaction)}
            className="flex items-center justify-center w-9 h-9 rounded-(--radius-md) hover:bg-(--color-background) focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
        >
            <Trash2 className="w-4 h-4 text-(--color-danger)" aria-hidden="true" />
        </button>
    );

    // Botão desativado não recebe o ponteiro; a dica fica no contêiner.
    return isPluggy ? (
        <Tooltip side="bottom" label="Importado: não pode ser excluído">
            {button}
        </Tooltip>
    ) : (
        button
    );
}

export default function TransactionsList({ transactions, categories, onEdit, onDelete }: TransactionsListProps) {
    return (
        <>
            {/* Desktop: tabela semântica */}
            {/* A tabela rola por dentro, com o cabeçalho fixo, sem esticar a página. */}
            <Card
                role="region"
                aria-label="Lista de lançamentos"
                tabIndex={0}
                className="hidden lg:block max-h-[max(20rem,calc(100dvh-30rem))] overflow-auto !pt-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary)"
            >
                <table className="w-full text-left">
                    <thead className="sticky top-0 z-10 bg-(--color-surface) shadow-[0_1px_0_var(--color-border)]">
                        <tr>
                            <th scope="col" className="py-4 pr-4 text-sm text-(--color-muted) font-medium">Categoria</th>
                            <th scope="col" className="py-4 pr-4 text-sm text-(--color-muted) font-medium">Descrição</th>
                            <th scope="col" className="py-4 pr-4 text-sm text-(--color-muted) font-medium">Data</th>
                            <th scope="col" className="py-4 pr-4 text-sm text-(--color-muted) font-medium">Valor</th>
                            <th scope="col" className="py-4 pr-4 text-sm text-(--color-muted) font-medium">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transactions.map((transaction) => {
                            const CategoryIcon = getCategoryIcon(resolveCategoryIconName(categories, transaction.categoryId));
                            return (
                                <tr key={transaction.id} className="group border-b border-(--color-dark)/5 last:border-0 hover:bg-(--color-background)/40">
                                    <td className="py-3 pr-4">
                                        <span className="inline-flex items-center gap-2">
                                            <CategoryIcon className="w-4 h-4 text-(--color-primary)" aria-hidden="true" />
                                            {transaction.categoryName}
                                            <RuleBadge transaction={transaction} />
                                        </span>
                                    </td>
                                    <td className="py-3 pr-4">{transaction.description}</td>
                                    <td className="py-3 pr-4">{formatDateBR(transaction.date)}</td>
                                    <td className="py-3 pr-4 font-medium">
                                        <AmountLabel transaction={transaction} />
                                    </td>
                                    <td className="py-3 pr-4">
                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                aria-label={`Editar lançamento ${transaction.description}`}
                                                onClick={() => onEdit(transaction)}
                                                className="flex items-center justify-center w-9 h-9 rounded-(--radius-md) hover:bg-(--color-background) focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
                                            >
                                                <Pencil className="w-4 h-4 text-(--color-dark)" aria-hidden="true" />
                                            </button>
                                            <DeleteButton transaction={transaction} onDelete={onDelete} />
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
                    const CategoryIcon = getCategoryIcon(resolveCategoryIconName(categories, transaction.categoryId));
                    return (
                        <Card key={transaction.id} className="flex flex-col gap-2">
                            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                                <span className="inline-flex min-w-0 items-center gap-2 break-words font-medium text-(--color-dark)">
                                    <CategoryIcon className="w-4 h-4 text-(--color-primary) shrink-0" aria-hidden="true" />
                                    {transaction.description}
                                </span>
                                <AmountLabel transaction={transaction} />
                            </div>
                            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                                <span className="inline-flex flex-wrap items-center gap-2">
                                    <Badge variant="default">{transaction.categoryName}</Badge>
                                    <RuleBadge transaction={transaction} />
                                </span>
                                <div className="ml-auto flex items-center gap-2">
                                    <span className="text-sm text-(--color-muted)">{formatDateBR(transaction.date)}</span>
                                    <button
                                        type="button"
                                        aria-label={`Editar lançamento ${transaction.description}`}
                                        onClick={() => onEdit(transaction)}
                                        className="flex items-center justify-center min-w-11 min-h-11 rounded-(--radius-md) hover:bg-(--color-background) focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
                                    >
                                        <Pencil className="w-4 h-4 text-(--color-dark)" aria-hidden="true" />
                                    </button>
                                    <DeleteButton transaction={transaction} onDelete={onDelete} />
                                </div>
                            </div>
                        </Card>
                    );
                })}
            </div>
        </>
    );
}
