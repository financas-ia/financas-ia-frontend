import { useCallback, useEffect, useState } from "react";
import { categoryLimitService } from "@/features/orcamentos/services/categoryLimit.service";
import type { CategoryLimit } from "@/features/orcamentos/types/categoryLimit";

export function useCategoryLimits() {
    const [data, setData] = useState<CategoryLimit[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchList = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await categoryLimitService.list();
            setData(result);
        } catch {
            setError("Não foi possível carregar os limites por categoria.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void fetchList();
    }, [fetchList]);

    return {
        data,
        isLoading,
        error,
        refetch: fetchList,
    };
}
