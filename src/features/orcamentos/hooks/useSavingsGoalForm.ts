import { useState } from "react";
import { savingsGoalService } from "@/features/orcamentos/services/savingsGoal.service";
import type { SavingsGoal, SavingsGoalPayload } from "@/features/orcamentos/types/savingsGoal";

export interface SavingsGoalFormValues {
    name: string;
    targetAmount: string;
    currentAmount: string;
    dueDate: string;
}

const FIELD_ORDER: (keyof SavingsGoalFormValues)[] = ["name", "targetAmount", "currentAmount", "dueDate"];

function buildInitialValues(goal: SavingsGoal | null): SavingsGoalFormValues {
    if (!goal) {
        return { name: "", targetAmount: "", currentAmount: "0", dueDate: "" };
    }
    return {
        name: goal.name,
        targetAmount: String(goal.targetAmount),
        currentAmount: String(goal.currentAmount),
        dueDate: goal.dueDate ?? "",
    };
}

export interface SubmitResult {
    success: boolean;
    firstInvalidField?: keyof SavingsGoalFormValues;
}

export function useSavingsGoalForm(
    goal: SavingsGoal | null,
    existingGoals: SavingsGoal[],
    onSaved: (goal: SavingsGoal, mode: "create" | "edit") => void
) {
    const [values, setValues] = useState<SavingsGoalFormValues>(() => buildInitialValues(goal));
    const [errors, setErrors] = useState<Partial<Record<keyof SavingsGoalFormValues, string>>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [apiError, setApiError] = useState<string | null>(null);

    const validateField = (field: keyof SavingsGoalFormValues, vals: SavingsGoalFormValues): string | undefined => {
        switch (field) {
            case "name": {
                const trimmed = vals.name.trim();
                if (!trimmed) return "Informe um nome para a meta.";
                const duplicated = existingGoals.some(
                    (existing) => existing.id !== goal?.id && existing.name.trim().toLowerCase() === trimmed.toLowerCase()
                );
                if (duplicated) return "Já existe uma meta com esse nome.";
                return undefined;
            }
            case "targetAmount": {
                if (!vals.targetAmount.trim()) return "Informe um valor-alvo maior que zero.";
                const parsed = Number(vals.targetAmount);
                if (Number.isNaN(parsed) || parsed <= 0) return "Informe um valor-alvo maior que zero.";
                return undefined;
            }
            case "currentAmount": {
                if (!vals.currentAmount.trim()) return undefined;
                const current = Number(vals.currentAmount);
                if (Number.isNaN(current) || current < 0) return "Informe um valor atual válido.";
                const target = Number(vals.targetAmount);
                if (!Number.isNaN(target) && current > target) {
                    return "O valor atual não pode ser maior que o valor-alvo.";
                }
                return undefined;
            }
            default:
                return undefined;
        }
    };

    const runValidation = (field: keyof SavingsGoalFormValues, vals: SavingsGoalFormValues) => {
        const message = validateField(field, vals);
        setErrors((prev) => {
            const next = { ...prev };
            if (message) next[field] = message;
            else delete next[field];
            return next;
        });
        return message;
    };

    const handleChange = (field: keyof SavingsGoalFormValues, value: string) => {
        setValues((prev) => ({ ...prev, [field]: value }));
    };

    const handleBlur = (field: keyof SavingsGoalFormValues) => {
        runValidation(field, values);
    };

    const handleSubmit = async (): Promise<SubmitResult> => {
        const nextErrors: Partial<Record<keyof SavingsGoalFormValues, string>> = {};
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
            const payload: SavingsGoalPayload = {
                name: values.name.trim(),
                targetAmount: Number(values.targetAmount),
                currentAmount: values.currentAmount.trim() ? Number(values.currentAmount) : 0,
                dueDate: values.dueDate || undefined,
            };

            const saved = goal
                ? await savingsGoalService.update(goal.id, payload)
                : await savingsGoalService.create(payload);

            onSaved(saved, goal ? "edit" : "create");
            return { success: true };
        } catch {
            setApiError("Não foi possível salvar a meta. Tente novamente.");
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
