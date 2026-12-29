import { useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { toast } from "react-toastify";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { transactionService } from "@/features/transacoes/services/transaction.service";
import { formatCurrencyBRL, formatDateBR } from "@/features/transacoes/utils/format";
import { CAUTION_TEXT, resultMessage, type SimilarOffer } from "@/features/transacoes/utils/similar";

const TITLE_ID = "similar-transactions-title";

type ConflictAnswer = "keep" | "change" | "varies";

const CHECKBOX = "size-5 shrink-0 accent-(--color-primary)";

/** O servidor explica as recusas (400); as demais falhas ficam sem detalhe. */
function refusalReason(error: unknown): string {
    if (!isAxiosError<{ message?: string }>(error) || error.response?.status !== 400) return "";
    return error.response.data?.message ?? "";
}

interface SimilarTransactionsModalProps extends SimilarOffer {
    transactionId: string;
    categoryId: string;
    categoryName: string;
    /** Nome da categoria da regra pausada. */
    ruleCategoryName: string;
    onClose: () => void;
    onApplied: () => void;
}

export default function SimilarTransactionsModal({
    similar,
    offerFuture,
    pausedRule,
    transactionId,
    categoryId,
    categoryName,
    ruleCategoryName,
    onClose,
    onApplied,
}: SimilarTransactionsModalProps) {
    const { items, total, truncated, preselected, caution } = similar;
    const [selected, setSelected] = useState(() => new Set(preselected ? items.map((item) => item.id) : []));
    const [future, setFuture] = useState(false);
    const [answer, setAnswer] = useState<ConflictAnswer>("varies");
    const [applied, setApplied] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const allSelected = selected.size === items.length;
    const showList = items.length > 0 && !applied;
    const count = showList ? selected.size : 0;
    const ruleCategoryId =
        answer === "keep" ? pausedRule?.categoryId : answer === "change" || future ? categoryId : undefined;

    let title = `Aplicar ${categoryName} às próximas?`;
    if (items.length > 0) title = `Aplicar ${categoryName} aos iguais?`;
    else if (pausedRule) title = "Regra pausada";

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
        setError(null);
        let done = applied;
        try {
            if (count > 0) {
                const result = await transactionService.categorize(categoryId, [...selected]);
                toast.success(resultMessage(result.applied, result.skipped));
                done = true;
                setApplied(true);
                onApplied();
            }
            if (ruleCategoryId) {
                await transactionService.authorizeRule(transactionId, ruleCategoryId);
                const name = ruleCategoryId === categoryId ? categoryName : ruleCategoryName;
                toast.success(`As próximas importações iguais irão para ${name}.`);
            }
            onClose();
        } catch (failure) {
            const summary = done
                ? "Os lançamentos foram atualizados, mas a regra não foi salva."
                : "Não foi possível salvar. Nada foi alterado.";
            setError(`${summary} ${refusalReason(failure) || "Tente novamente."}`);
            setIsSaving(false);
        }
    };

    return (
        <Modal isOpen onClose={close} titleId={TITLE_ID}>
            <form onSubmit={apply} className="flex flex-col gap-4">
                <h2 id={TITLE_ID} className="text-lg font-medium text-(--color-dark)">
                    {title}
                </h2>

                {showList && (
                    <>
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

                        <ul className="max-h-[35dvh] shrink-0 overflow-y-auto flex flex-col divide-y divide-(--color-border)">
                            {items.map((item) => (
                                <li key={item.id}>
                                    <label className="flex items-center gap-3 py-2 min-h-11 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={selected.has(item.id)}
                                            onChange={() => toggle(item.id)}
                                            className={CHECKBOX}
                                        />
                                        <span className="min-w-0 flex-1 flex flex-col">
                                            <span className="truncate text-sm text-(--color-dark)">
                                                {item.description}
                                            </span>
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
                    </>
                )}

                {offerFuture && (
                    <label className="flex items-center gap-3 min-h-11 cursor-pointer text-sm text-(--color-dark)">
                        <input
                            type="checkbox"
                            checked={future}
                            onChange={(e) => setFuture(e.target.checked)}
                            className={CHECKBOX}
                        />
                        Aplicar também às próximas importações
                    </label>
                )}

                {pausedRule && (
                    <fieldset className="flex flex-col text-sm text-(--color-dark)">
                        <legend className="mb-1">
                            As próximas iguais iam para {ruleCategoryName} automaticamente. A regra foi pausada. O que
                            aconteceu?
                        </legend>
                        {(
                            [
                                ["keep", `Só esta é diferente: manter ${ruleCategoryName}`],
                                ["change", `Mudei de ideia: usar ${categoryName}`],
                                ["varies", "Varia: não categorizar sozinho"],
                            ] as const
                        )
                            .filter(([value]) => value !== "keep" || pausedRule.categoryActive)
                            .map(([value, label]) => (
                                <label key={value} className="flex items-center gap-3 min-h-11 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="conflict"
                                        checked={answer === value}
                                        onChange={() => setAnswer(value)}
                                        className={CHECKBOX}
                                    />
                                    {label}
                                </label>
                            ))}
                    </fieldset>
                )}

                {error && (
                    <p role="alert" className="text-sm text-(--color-danger)">
                        {error}
                    </p>
                )}

                <div className="flex justify-end gap-3">
                    <Button type="button" variant="secondary" onClick={close} disabled={isSaving}>
                        {applied ? "Fechar" : "Agora não"}
                    </Button>
                    <Button type="submit" variant="primary" disabled={isSaving || (count === 0 && !ruleCategoryId)}>
                        {isSaving ? "Salvando..." : count > 0 ? `Aplicar (${count})` : "Confirmar"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
