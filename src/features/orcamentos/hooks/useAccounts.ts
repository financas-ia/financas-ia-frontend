import { useCallback, useEffect, useState } from "react";
import { accountService } from "@/features/orcamentos/services/account.service";
import type { AccountResponseDTO } from "@/features/orcamentos/types/account";

export function useAccounts() {
    const [data, setData] = useState<AccountResponseDTO[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchAccounts = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await accountService.list();
            setData(result);
        } catch {
            setError("Não foi possível carregar suas contas conectadas.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void fetchAccounts();
    }, [fetchAccounts]);

    return {
        accounts: data,
        isLoading,
        error,
        refetch: fetchAccounts,
    };
}
