import type { FormEvent } from "react";
import { X } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import { CATEGORIES } from "@/features/transacoes/services/transaction.service";
import { useCategoryLimitForm } from "@/features/orcamentos/hooks/useCategoryLimitForm";
import type { CategoryLimitFormValues } from "@/features/orcamentos/hooks/useCategoryLimitForm";
import type { CategoryLimit } from "@/features/orcamentos/types/categoryLimit";

const TITLE_ID = "category-limit-modal-title";

const FIELD_ID: Record<keyof CategoryLimitFormValues, string> = {
    categoryId: "category-limit-category",
    limitAmount: "category-limit-amount",
};

interface CategoryLimitModalProps {
    isOpen: boolean;
    limit: CategoryLimit | null;
    /** Categoria pré-selecionada e travada ao abrir via "Editar limite" de um card existente. */
    presetCategoryId?: string;
    existingLimits: CategoryLimit[];
    onClose: () => void;
    onSaved: (limit: CategoryLimit, mode: "create" | "edit") => void;
}

export default function CategoryLimitModal({
    isOpen,
    limit,
    presetCategoryId,
    existingLimits,
    onClose,
    onSaved,
}: CategoryLimitModalProps) {
    const { values, errors, apiError, isSubmitting, handleChange, handleBlur, handleSubmit } = useCategoryLimitForm(
        limit,
        presetCategoryId,
        existingLimits,
        onSaved
    );

    const isCategoryLocked = Boolean(limit ?? presetCategoryId);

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
                        {limit ? "Editar limite" : "Definir limite"}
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

                <Select
                    id={FIELD_ID.categoryId}
                    name="categoryId"
                    label="Categoria"
                    value={values.categoryId}
                    onChange={(e) => handleChange("categoryId", e.target.value)}
                    onBlur={() => handleBlur("categoryId")}
                    error={errors.categoryId}
                    disabled={isCategoryLocked}
                    wrapperClassName="w-full"
                    options={[
                        { value: "", label: "Selecione uma categoria" },
                        ...CATEGORIES.map((category) => ({ value: category.id, label: category.label })),
                    ]}
                />

                <Input
                    id={FIELD_ID.limitAmount}
                    name="limitAmount"
                    label="Limite mensal"
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0"
                    value={values.limitAmount}
                    onChange={(e) => handleChange("limitAmount", e.target.value)}
                    onBlur={() => handleBlur("limitAmount")}
                    error={errors.limitAmount}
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
