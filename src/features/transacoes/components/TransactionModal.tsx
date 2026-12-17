import type { FormEvent } from "react";
import { X } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Chip from "@/components/ui/Chip";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import { CATEGORIES } from "@/features/transacoes/services/transaction.service";
import { getCategoryIcon } from "@/lib/icons";
import { useTransactionForm } from "@/features/transacoes/hooks/useTransactionForm";
import type { Transaction } from "@/features/transacoes/types/transaction";
import type { TransactionFormValues } from "@/features/transacoes/hooks/useTransactionForm";

const TITLE_ID = "transaction-modal-title";

const FIELD_ID: Record<keyof TransactionFormValues, string> = {
    type: "transaction-type-group",
    amount: "transaction-amount",
    description: "transaction-description",
    categoryId: "transaction-category",
    date: "transaction-date",
};

interface TransactionModalProps {
    isOpen: boolean;
    transaction: Transaction | null;
    onClose: () => void;
    onSaved: (transaction: Transaction, mode: "create" | "edit") => void;
}

export default function TransactionModal({ isOpen, transaction, onClose, onSaved }: TransactionModalProps) {
    const { values, errors, apiError, isSubmitting, maxDate, handleChange, handleBlur, handleSubmit } =
        useTransactionForm(transaction, onSaved);

    const selectedCategory = CATEGORIES.find((category) => category.id === values.categoryId);

    const handleFormSubmit = async (event: FormEvent) => {
        event.preventDefault();
        const result = await handleSubmit();
        if (!result.success && result.firstInvalidField) {
            document.getElementById(FIELD_ID[result.firstInvalidField])?.focus();
        }
    };

    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} titleId={TITLE_ID}>
            <form onSubmit={handleFormSubmit} className="flex flex-col gap-(--space-form-gap)">
                <div className="flex items-center justify-between">
                    <h2 id={TITLE_ID} className="text-lg font-medium text-(--color-dark)">
                        {transaction ? "Editar Lançamento" : "Novo Lançamento"}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Fechar modal"
                        disabled={isSubmitting}
                        className="flex items-center justify-center w-8 h-8 rounded-(--radius-md) hover:bg-(--color-background)/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
                    >
                        <X className="w-5 h-5 text-(--color-dark)" aria-hidden="true" />
                    </button>
                </div>

                <div className="flex flex-col gap-[5px]">
                    <span id="transaction-type-label" className="text-base text-(--color-dark)">
                        Tipo
                    </span>
                    <div
                        id={FIELD_ID.type}
                        role="radiogroup"
                        aria-labelledby="transaction-type-label"
                        tabIndex={-1}
                        className="flex gap-3 outline-none"
                    >
                        <div className={`rounded-(--radius-md) ${values.type === "receita" ? "ring-2 ring-(--color-success)" : ""}`}>
                            <Chip
                                role="radio"
                                aria-checked={values.type === "receita"}
                                active={values.type === "receita"}
                                onClick={() => handleChange("type", "receita")}
                            >
                                Receita
                            </Chip>
                        </div>
                        <div className={`rounded-(--radius-md) ${values.type === "despesa" ? "ring-2 ring-(--color-danger)" : ""}`}>
                            <Chip
                                role="radio"
                                aria-checked={values.type === "despesa"}
                                active={values.type === "despesa"}
                                onClick={() => handleChange("type", "despesa")}
                            >
                                Despesa
                            </Chip>
                        </div>
                    </div>
                    {errors.type && (
                        <span role="alert" className="text-sm text-(--color-danger)">
                            {errors.type}
                        </span>
                    )}
                </div>

                <Input
                    id={FIELD_ID.amount}
                    name="amount"
                    label="Valor"
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0"
                    value={values.amount}
                    onChange={(e) => handleChange("amount", e.target.value)}
                    onBlur={() => handleBlur("amount")}
                    error={errors.amount}
                    wrapperClassName="flex flex-col gap-[5px] w-full"
                />

                <Input
                    id={FIELD_ID.description}
                    name="description"
                    label="Descrição"
                    type="text"
                    value={values.description}
                    onChange={(e) => handleChange("description", e.target.value)}
                    onBlur={() => handleBlur("description")}
                    error={errors.description}
                    wrapperClassName="flex flex-col gap-[5px] w-full"
                />

                <div className="flex items-end gap-3">
                    <div className="flex-1">
                        <Select
                            id={FIELD_ID.categoryId}
                            name="categoryId"
                            label="Categoria"
                            value={values.categoryId}
                            onChange={(e) => handleChange("categoryId", e.target.value)}
                            onBlur={() => handleBlur("categoryId")}
                            error={errors.categoryId}
                            wrapperClassName="w-full"
                            options={[{ value: "", label: "Selecione uma categoria" }, ...CATEGORIES.map((category) => ({ value: category.id, label: category.label }))]}
                        />
                    </div>
                    {selectedCategory &&
                        [selectedCategory].map((category) => {
                            const Icon = getCategoryIcon(category.icon);
                            return <Icon key={category.id} className="w-5 h-5 mb-[12px] text-(--color-primary) shrink-0" aria-hidden="true" />;
                        })}
                </div>

                <Input
                    id={FIELD_ID.date}
                    name="date"
                    label="Data de competência"
                    type="date"
                    max={maxDate}
                    value={values.date}
                    onChange={(e) => handleChange("date", e.target.value)}
                    onBlur={() => handleBlur("date")}
                    error={errors.date}
                    wrapperClassName="flex flex-col gap-[5px] w-full"
                />

                {apiError && (
                    <span role="alert" className="text-sm text-(--color-danger)">
                        {apiError}
                    </span>
                )}

                <div className="flex justify-end gap-3 mt-2">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
                        Cancelar
                    </Button>
                    <Button type="submit" variant="primary" disabled={isSubmitting}>
                        {isSubmitting ? "Salvando..." : "Salvar"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
