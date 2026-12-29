import { useState, type FormEvent } from "react";
import { toast } from "react-toastify";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { transactionService } from "@/features/transacoes/services/transaction.service";
import { formatCurrencyBRL, formatDateBR } from "@/features/transacoes/utils/format";
import { CAUTION_TEXT, resultMessage } from "@/features/transacoes/utils/similar";
import type { SimilarTransactions } from "@/features/transacoes/types/transaction";

const TITLE_ID = "similar-transactions-title";

interface SimilarTransactionsModalProps {
    similar: SimilarTransactions;
    categoryId: string;
    categoryName: string;
    onClose: () => void;
    onApplied: () => void;
}

export default function SimilarTransactionsModal({
    similar,
    categoryId,
    categoryName,
    onClose,
    onApplied,
}: SimilarTransactionsModalProps) {
    const { items, total, truncated, preselected, caution } = similar;
    const [selected, setSelected] = useState(() => new Set(preselected ? items.map((item) => item.id) : []));
    const [isSaving, setIsSaving] = useState(false);
    const [failed, setFailed] = useState(false);

    const allSelected = selected.size === items.length;

    const toggle = (id: string) => {
        setSelected((previous) => {
            const next = new Set(previous);
            if (!next.delete(id)) next.add(id);
            return next;
        });
    };

    const close = () => {
        if (!isSaving) onClose();
    };

    const apply = async (event: FormEvent) => {
        event.preventDefault();
        setIsSaving(true);
        setFailed(false);
        try {
            const result = await transactionService.categorize(categoryId, [...selected]);
            toast.success(resultMessage(result.applied, result.skipped));
            onApplied();
        } catch {
            setFailed(true);
            setIsSaving(false);
        }
    };

    return (
        <Modal isOpen onClose={close} titleId={TITLE_ID}>
            <form onSubmit={apply} className="flex flex-col gap-4">
                <h2 id={TITLE_ID} className="text-lg font-medium text-(--color-dark)">
                    Aplicar {categoryName} aos iguais?
                </h2>
                <p className="text-sm text-(--color-muted)">
                    {total === 1
                        ? "Há 1 lançamento com a mesma descrição em Outros."
                        : `Há ${total} lançamentos com a mesma descrição em Outros.`}
                    {truncated && ` São exibidos os ${items.length} mais recentes.`}
                </p>
                {caution && (
                    <p className="text-sm text-(--color-dark) bg-(--color-background)/60 rounded-(--radius-md) p-3">
                        {CAUTION_TEXT[caution]} Marque só os que são {categoryName}.
                    </p>
                )}

                <button
                    type="button"
                    onClick={() => setSelected(new Set(allSelected ? [] : items.map((item) => item.id)))}
                    className="self-start min-h-11 md:min-h-0 text-sm underline text-(--color-primary-text)"
                >
                    {allSelected ? "Desmarcar todos" : "Marcar todos"}
                </button>

                <ul className="max-h-[40dvh] overflow-y-auto flex flex-col divide-y divide-(--color-border)">
                    {items.map((item) => (
                        <li key={item.id}>
                            <label className="flex items-center gap-3 py-2 min-h-11 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={selected.has(item.id)}
                                    onChange={() => toggle(item.id)}
                                    className="size-5 shrink-0 accent-(--color-primary)"
                                />
                                <span className="min-w-0 flex-1 flex flex-col">
                                    <span className="truncate text-sm text-(--color-dark)">{item.description}</span>
                                    <span className="truncate text-xs text-(--color-muted)">
                                        {formatDateBR(item.date)}
                                        {item.account && ` · ${item.account}`}
                                    </span>
                                </span>
                                <span className="text-sm tabular-nums text-(--color-dark)">
                                    {formatCurrencyBRL(item.amount)}
                                </span>
                            </label>
                        </li>
                    ))}
                </ul>

                {failed && (
                    <p role="alert" className="text-sm text-(--color-danger)">
                        Não foi possível aplicar. Nada foi alterado; tente novamente.
                    </p>
                )}

                <div className="flex justify-end gap-3">
                    <Button type="button" variant="secondary" onClick={close} disabled={isSaving}>
                        Agora não
                    </Button>
                    <Button type="submit" variant="primary" disabled={isSaving || selected.size === 0}>
                        {isSaving ? "Aplicando..." : `Aplicar (${selected.size})`}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
