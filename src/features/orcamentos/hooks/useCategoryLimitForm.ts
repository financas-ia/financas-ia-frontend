import { useState } from "react";
import { categoryLimitService } from "@/features/orcamentos/services/categoryLimit.service";
import type { CategoryLimit, CategoryLimitPayload } from "@/features/orcamentos/types/categoryLimit";

export interface CategoryLimitFormValues {
    categoryId: string;
    limitAmount: string;
}

const FIELD_ORDER: (keyof CategoryLimitFormValues)[] = ["categoryId", "limitAmount"];

function buildInitialValues(limit: CategoryLimit | null, presetCategoryId?: string): CategoryLimitFormValues {
    if (!limit) {
        return { categoryId: presetCategoryId ?? "", limitAmount: "" };
    }
    return { categoryId: limit.categoryId, limitAmount: String(limit.limitAmount) };
}

export interface SubmitResult {
    success: boolean;
    firstInvalidField?: keyof CategoryLimitFormValues;
}

export function useCategoryLimitForm(
    limit: CategoryLimit | null,
    presetCategoryId: string | undefined,
    existingLimits: CategoryLimit[],
    onSaved: (limit: CategoryLimit, mode: "create" | "edit") => void
) {
    const [values, setValues] = useState<CategoryLimitFormValues>(() => buildInitialValues(limit, presetCategoryId));
    const [errors, setErrors] = useState<Partial<Record<keyof CategoryLimitFormValues, string>>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [apiError, setApiError] = useState<string | null>(null);

    const validateField = (field: keyof CategoryLimitFormValues, vals: CategoryLimitFormValues): string | undefined => {
        switch (field) {
            case "categoryId":
                return vals.categoryId ? undefined : "Selecione uma categoria.";
            case "limitAmount": {
                if (!vals.limitAmount.trim()) return "Informe um limite maior que zero.";
                const parsed = Number(vals.limitAmount);
                if (Number.isNaN(parsed) || parsed <= 0) return "Informe um limite maior que zero.";
                return undefined;
            }
            default:
                return undefined;
        }
    };

    const runValidation = (field: keyof CategoryLimitFormValues, vals: CategoryLimitFormValues) => {
        const message = validateField(field, vals);
        setErrors((prev) => {
            const next = { ...prev };
            if (message) next[field] = message;
            else delete next[field];
            return next;
        });
        return message;
    };

    const handleChange = (field: keyof CategoryLimitFormValues, value: string) => {
        setValues((prev) => ({ ...prev, [field]: value }));
    };

    const handleBlur = (field: keyof CategoryLimitFormValues) => {
        runValidation(field, values);
    };

    const handleSubmit = async (): Promise<SubmitResult> => {
        const nextErrors: Partial<Record<keyof CategoryLimitFormValues, string>> = {};
        FIELD_ORDER.forEach((field) => {
            const message = validateField(field, values);
            if (message) nextErrors[field] = message;
        });
        setErrors(nextErrors);

        const firstInvalidField = FIELD_ORDER.find((field) => nextErrors[field]);
        if (firstInvalidField) {
            return { success: false, firstInvalidField };
        }

        setApiError(null);
        setIsSubmitting(true);
        try {
            // Evita duplicar um card para a mesma categoria: se já existe limite
            // definido para a categoria selecionada, atualiza-o em vez de criar outro.
            const targetLimit = limit ?? existingLimits.find((existing) => existing.categoryId === values.categoryId) ?? null;

            const payload: CategoryLimitPayload = {
                categoryId: values.categoryId,
                limitAmount: Number(values.limitAmount),
                currentSpent: targetLimit?.currentSpent ?? 0,
            };

            const saved = targetLimit
                ? await categoryLimitService.update(targetLimit.id, payload)
                : await categoryLimitService.create(payload);

            onSaved(saved, targetLimit ? "edit" : "create");
            return { success: true };
        } catch {
            setApiError("Não foi possível salvar o limite. Tente novamente.");
            return { success: false };
        } finally {
            setIsSubmitting(false);
        }
    };

    return {
        values,
        errors,
        apiError,
        isSubmitting,
        handleChange,
        handleBlur,
        handleSubmit,
    };
}
