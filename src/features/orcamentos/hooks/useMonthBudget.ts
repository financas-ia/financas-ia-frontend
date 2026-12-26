import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { notifyError } from "@/lib/notify";
import { budgetService } from "@/features/orcamentos/services/budget.service";
import { getApiErrorMessage } from "@/lib/apiError";

/** Orçamento do mês corrente: leitura, despesas acumuladas e definição do valor. */
export function useMonthBudget() {
    const [monthBudget, setMonthBudget] = useState<number | null>(null);
    const [monthExpenses, setMonthExpenses] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const load = useCallback(async () => {
        setIsLoading(true);
        setHasError(false);
        try {
            const [budget, expenses] = await Promise.all([
                budgetService.getCurrent(),
                budgetService.getMonthExpenses(),
            ]);
            setMonthBudget(budget?.monthBudget ?? null);
            setMonthExpenses(expenses);
        } catch {
            setHasError(true);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load();
    }, [load]);

    /** Devolve `true` quando o valor foi salvo. */
    const save = async (value: number): Promise<boolean> => {
        setIsSaving(true);
        try {
            const budget = await budgetService.define(value);
            setMonthBudget(budget.monthBudget);
            toast.success("Orçamento do mês salvo!");
            return true;
        } catch (error: unknown) {
            notifyError(getApiErrorMessage(error, "Não foi possível salvar o orçamento. Tente novamente."));
            return false;
        } finally {
            setIsSaving(false);
        }
    };

    return { monthBudget, monthExpenses, isLoading, hasError, isSaving, reload: load, save };
}
