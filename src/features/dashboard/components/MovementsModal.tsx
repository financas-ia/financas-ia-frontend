import { X } from "lucide-react";
import { Link } from "react-router-dom";
import Modal from "@/components/ui/Modal";
import { classify, formatIsoDateBR } from "@/features/dashboard/utils/dashboardCalculations";
import type { Transaction } from "@/features/transacoes/types/transaction";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";

const TITLE_ID = "movements-title";

interface MovementsModalProps {
    title: string;
    total: number;
    transactions: Transaction[];
    onClose: () => void;
}

export default function MovementsModal({ title, total, transactions, onClose }: MovementsModalProps) {
    return (
        <Modal isOpen onClose={onClose} titleId={TITLE_ID}>
            <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <h2 id={TITLE_ID} className="text-lg font-medium text-(--color-dark)">
                            {title}
                        </h2>
                        <p className="text-sm text-(--color-muted)">
                            Total de {formatCurrencyBRL(total)} · {transactions.length}{" "}
                            {transactions.length === 1 ? "lançamento" : "lançamentos"}
                        </p>
                    </div>
                    <button
                        type="button"
                        aria-label="Fechar"
                        onClick={onClose}
                        className="flex min-h-11 min-w-11 items-center justify-center rounded-(--radius-md) focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary)"
                    >
                        <X size={18} aria-hidden="true" />
                    </button>
                </div>
                {transactions.length === 0 ? (
                    <p className="text-sm text-(--color-muted)">Nenhum lançamento neste mês.</p>
                ) : (
                    <ul className="flex max-h-[55dvh] flex-col overflow-y-auto pr-3">
                        {transactions.map((transaction) => {
                            // Estorno aparece negativo na despesa, porque abate o total.
                            const { value } = classify(transaction);
                            return (
                                <li
                                    key={transaction.id}
                                    className="flex items-start justify-between gap-3 border-b border-(--color-border) py-2 last:border-0"
                                >
                                    <div className="min-w-0">
                                        <p className="break-words text-(--color-dark)">{transaction.description}</p>
                                        <p className="text-xs text-(--color-muted)">
                                            {transaction.categoryName} · {formatIsoDateBR(transaction.date)}
                                        </p>
                                    </div>
                                    <span className="whitespace-nowrap text-(--color-dark)">
                                        {formatCurrencyBRL(value)}
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                )}
                <Link to="/transacoes" className="self-start text-sm font-medium text-(--color-primary) underline">
                    Abrir todos os lançamentos
                </Link>
            </div>
        </Modal>
    );
}
