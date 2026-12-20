import type { FormEvent } from "react";
import { X } from "lucide-react";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { useSavingsGoalForm } from "@/features/orcamentos/hooks/useSavingsGoalForm";
import type { SavingsGoalFormValues } from "@/features/orcamentos/hooks/useSavingsGoalForm";
import type { SavingsGoal } from "@/features/orcamentos/types/savingsGoal";

const TITLE_ID = "savings-goal-modal-title";

const FIELD_ID: Record<keyof SavingsGoalFormValues, string> = {
    name: "savings-goal-name",
    targetAmount: "savings-goal-target-amount",
    currentAmount: "savings-goal-current-amount",
    dueDate: "savings-goal-due-date",
};

interface SavingsGoalModalProps {
    isOpen: boolean;
    goal: SavingsGoal | null;
    existingGoals: SavingsGoal[];
    onClose: () => void;
    onSaved: (goal: SavingsGoal, mode: "create" | "edit") => void;
}

export default function SavingsGoalModal({ isOpen, goal, existingGoals, onClose, onSaved }: SavingsGoalModalProps) {
    const { values, errors, apiError, isSubmitting, handleChange, handleBlur, handleSubmit } = useSavingsGoalForm(
        goal,
        existingGoals,
        onSaved
    );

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
                        {goal ? "Editar meta" : "Nova meta"}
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

                <Input
                    id={FIELD_ID.name}
                    name="name"
                    label="Nome"
                    type="text"
                    value={values.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    onBlur={() => handleBlur("name")}
                    error={errors.name}
                    wrapperClassName="flex flex-col gap-[5px] w-full"
                />

                <Input
                    id={FIELD_ID.targetAmount}
                    name="targetAmount"
                    label="Valor-alvo"
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0"
                    value={values.targetAmount}
                    onChange={(e) => handleChange("targetAmount", e.target.value)}
                    onBlur={() => handleBlur("targetAmount")}
                    error={errors.targetAmount}
                    wrapperClassName="flex flex-col gap-[5px] w-full"
                />

                <Input
                    id={FIELD_ID.currentAmount}
                    name="currentAmount"
                    label="Valor atual (aporte inicial)"
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0"
                    value={values.currentAmount}
                    onChange={(e) => handleChange("currentAmount", e.target.value)}
                    onBlur={() => handleBlur("currentAmount")}
                    error={errors.currentAmount}
                    wrapperClassName="flex flex-col gap-[5px] w-full"
                />

                <Input
                    id={FIELD_ID.dueDate}
                    name="dueDate"
                    label="Prazo"
                    type="date"
                    value={values.dueDate}
                    onChange={(e) => handleChange("dueDate", e.target.value)}
                    onBlur={() => handleBlur("dueDate")}
                    error={errors.dueDate}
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
