import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { savingsGoalService } from "@/features/orcamentos/services/savingsGoal.service";
import type { SavingsGoal } from "@/features/orcamentos/types/savingsGoal";

export function useSavingsGoals() {
    const [data, setData] = useState<SavingsGoal[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchList = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await savingsGoalService.list();
            setData(result);
        } catch {
            setError("Não foi possível carregar as metas de economia.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void fetchList();
    }, [fetchList]);

    const removeGoal = async (id: string) => {
        try {
            await savingsGoalService.remove(id);
            toast.success("Meta excluída com sucesso!");
            await fetchList();
        } catch {
            toast.error("Não foi possível excluir a meta.");
        }
    };

    return {
        data,
        isLoading,
        error,
        refetch: fetchList,
        removeGoal,
    };
}
