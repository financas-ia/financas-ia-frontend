import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { notifyError } from "@/lib/notify";
import { transactionService } from "@/features/transacoes/services/transaction.service";
import type { Transaction, TransactionFilters, TransactionType } from "@/features/transacoes/types/transaction";

const PAGE_SIZE = 5;

export interface TransactionFiltersState {
    type: TransactionType | "todos";
    categoryId: string;
    dateFrom: string;
    dateTo: string;
    search: string;
}

const EMPTY_FILTERS: TransactionFiltersState = {
    type: "todos",
    categoryId: "",
    dateFrom: "",
    dateTo: "",
    search: "",
};

export function useTransactions() {
    const [filters, setFilters] = useState<TransactionFiltersState>(EMPTY_FILTERS);
    const [page, setPage] = useState(1);
    const [data, setData] = useState<Transaction[]>([]);
    const [total, setTotal] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchList = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const apiFilters: TransactionFilters = {
                type: filters.type === "todos" ? undefined : filters.type,
                categoryId: filters.categoryId || undefined,
                startDate: filters.dateFrom || undefined,
                endDate: filters.dateTo || undefined,
                search: filters.search || undefined,
                page,
                pageSize: PAGE_SIZE,
            };
            const result = await transactionService.list(apiFilters);
            setData(result.data);
            setTotal(result.total);
        } catch {
            setError("Não foi possível carregar os lançamentos.");
        } finally {
            setIsLoading(false);
        }
    }, [filters, page]);

    useEffect(() => {
        // Efeito de busca de dados ao montar/mudar filtros e página; o
        // `set-state-in-effect` sinaliza qualquer setState dentro de um
        // efeito assíncrono, incluindo este padrão usual de fetch-on-mount.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void fetchList();
    }, [fetchList]);

    const hasActiveFilters =
        filters.type !== "todos" ||
        Boolean(filters.categoryId) ||
        Boolean(filters.dateFrom) ||
        Boolean(filters.dateTo) ||
        Boolean(filters.search);

    const updateFilters = (patch: Partial<TransactionFiltersState>) => {
        setFilters((prev) => ({ ...prev, ...patch }));
        setPage(1);
    };

    const clearFilters = () => {
        setFilters(EMPTY_FILTERS);
        setPage(1);
    };

    const removeTransaction = async (id: string) => {
        try {
            await transactionService.remove(id);
            toast.success("Lançamento excluído com sucesso!");
            await fetchList();
        } catch {
            notifyError("Não foi possível excluir o lançamento.");
        }
    };

    return {
        filters,
        updateFilters,
        clearFilters,
        hasActiveFilters,
        page,
        setPage,
        pageSize: PAGE_SIZE,
        data,
        total,
        isLoading,
        error,
        refetch: fetchList,
        removeTransaction,
    };
}
