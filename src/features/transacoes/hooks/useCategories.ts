import { useCallback, useEffect, useState } from "react";
import { transactionService } from "@/features/transacoes/services/transaction.service";
import type { Category } from "@/features/transacoes/types/transaction";

/** Carrega uma única vez as categorias (padrão + do usuário) para uso em formulários e filtros. */
export function useCategories() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchCategories = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await transactionService.listCategories();
            setCategories(result);
        } catch {
            setError("Não foi possível carregar as categorias.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void fetchCategories();
    }, [fetchCategories]);

    return { categories, isLoading, error, refetch: fetchCategories };
}
