import type { FormEvent } from "react";
import { X } from "lucide-react";
import { Link } from "react-router-dom";
import Modal from "@/components/ui/Modal";
import Chip from "@/components/ui/Chip";
import Input from "@/components/ui/Input";
import DatePicker from "@/components/ui/DatePicker";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import { useCategorySuggestion } from "@/features/transacoes/hooks/useCategorySuggestion";
import { useCategories } from "@/features/transacoes/hooks/useCategories";
import { getCategoryIcon } from "@/lib/icons";
import { useTransactionForm } from "@/features/transacoes/hooks/useTransactionForm";
import { maskCurrencyInput, formatCurrencyInputDisplay } from "@/lib/currencyMask";
import type { Transaction } from "@/features/transacoes/types/transaction";
import type { TransactionFormValues } from "@/features/transacoes/hooks/useTransactionForm";
import { isCategoryCompatible, selectableCategories } from "@/features/transacoes/utils/categories";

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
    const { values, errors, apiError, isSubmitting, maxDate, isPluggy, handleChange, handleBlur, handleSubmit } =
        useTransactionForm(transaction, onSaved);
    const { categories } = useCategories();

    const selectedCategory = categories.find((category) => category.id === values.categoryId);
    const otherFieldsDisabled = isPluggy || isSubmitting;
    const options = selectableCategories(categories, values.type, transaction);
    const suggestion = useCategorySuggestion(values.description, values.type);
    // Só em lançamento novo, e apenas uma categoria que o formulário aceitaria.
    const suggested = transaction
        ? undefined
        : options.find((category) => category.id === suggestion.suggestedId && category.id !== values.categoryId);

    const handleTypeChange = (type: "CREDIT" | "DEBIT") => {
        if (otherFieldsDisabled) return;
        handleChange("type", type);
        if (!transaction) void suggestion.request(type);
        if (selectedCategory && !isCategoryCompatible(selectedCategory, type)) handleChange("categoryId", "");
    };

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
            <form noValidate onSubmit={handleFormSubmit} className="flex flex-col gap-(--space-form-gap)">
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

                {isPluggy && (
                    <p className="text-sm text-(--color-muted) bg-(--color-background)/60 rounded-(--radius-md) p-3">
                        Este lançamento foi importado automaticamente. Só é possível alterar a categoria.
                    </p>
                )}

                {transaction?.categoryByRule && (
                    <p className="text-sm text-(--color-muted)">
                        Categorizado por regra. Veja ou remova em{" "}
                        <Link to="/configuracoes/regras" className="underline text-(--color-primary-text)">
                            Configurações, Regras
                        </Link>
                        .
                    </p>
                )}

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
                        <Chip
                            role="radio"
                            aria-checked={values.type === "CREDIT"}
                            aria-disabled={otherFieldsDisabled || undefined}
                            active={values.type === "CREDIT"}
                            tone="success"
                            onClick={() => handleTypeChange("CREDIT")}
                        >
                            Receita
                        </Chip>
                        <Chip
                            role="radio"
                            aria-checked={values.type === "DEBIT"}
                            aria-disabled={otherFieldsDisabled || undefined}
                            active={values.type === "DEBIT"}
                            tone="danger"
                            onClick={() => handleTypeChange("DEBIT")}
                        >
                            Despesa
                        </Chip>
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
                    type="text"
                    inputMode="numeric"
                    placeholder="R$ 0,00"
                    value={formatCurrencyInputDisplay(values.amount)}
                    onChange={(e) => handleChange("amount", maskCurrencyInput(e.target.value))}
                    onBlur={() => handleBlur("amount")}
                    error={errors.amount}
                    disabled={otherFieldsDisabled}
                    wrapperClassName="flex flex-col gap-[5px] w-full"
                />

                <Input
                    id={FIELD_ID.description}
                    name="description"
                    label="Descrição"
                    type="text"
                    value={values.description}
                    maxLength={255}
                    onChange={(e) => handleChange("description", e.target.value)}
                    onBlur={() => {
                        handleBlur("description");
                        if (!transaction) void suggestion.request();
                    }}
                    error={errors.description}
                    disabled={otherFieldsDisabled}
                    wrapperClassName="flex flex-col gap-[5px] w-full"
                />

                <div className="flex items-end gap-3">
                    <div className="flex-1">
                        <Select
                            id={FIELD_ID.categoryId}
                            label="Categoria"
                            value={values.categoryId}
                            onChange={(categoryId) => handleChange("categoryId", categoryId)}
                            onBlur={() => handleBlur("categoryId")}
                            error={errors.categoryId}
                            disabled={isSubmitting}
                            wrapperClassName="w-full"
                            options={[
                                { value: "", label: "Selecione uma categoria" },
                                ...options.map((category) => ({
                                    value: category.id,
                                    label: category.name,
                                })),
                            ]}
                        />
                    </div>
                    {selectedCategory &&
                        [selectedCategory].map((category) => {
                            const Icon = getCategoryIcon(category.icon);
                            return <Icon key={category.id} className="w-5 h-5 mb-[12px] text-(--color-primary) shrink-0" aria-hidden="true" />;
                        })}
                </div>

                {suggested && (
                    <div role="status" className="flex items-center justify-between gap-3 text-sm text-(--color-muted)">
                        <span>
                            Sugestão: <strong className="text-(--color-dark)">{suggested.name}</strong>
                        </span>
                        <Button type="button" variant="secondary" onClick={() => handleChange("categoryId", suggested.id)}>
                            Usar
                        </Button>
                    </div>
                )}

                <DatePicker
                    id={FIELD_ID.date}
                    label="Data de competência"
                    max={maxDate}
                    value={values.date}
                    onChange={(date) => handleChange("date", date)}
                    onBlur={() => handleBlur("date")}
                    error={errors.date}
                    disabled={otherFieldsDisabled}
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
