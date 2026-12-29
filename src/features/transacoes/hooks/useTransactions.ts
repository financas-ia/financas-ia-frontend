import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { notifyError } from "@/lib/notify";
import { getAmountRangeError } from "@/features/transacoes/utils/filters";
import { readPageSize, savePageSize } from "@/features/transacoes/utils/pageSize";
import { transactionService } from "@/features/transacoes/services/transaction.service";
import type { Transaction, TransactionFilters, TransactionSource, TransactionType } from "@/features/transacoes/types/transaction";

const SEARCH_DEBOUNCE_MS = 300;

export interface TransactionFiltersState {
    type: TransactionType | "todos";
    categoryId: string;
    dateFrom: string;
    dateTo: string;
    search: string;
    accountId: string;
    source: TransactionSource | "todas";
    /** Strings da máscara de moeda; "" quando vazio. */
    minAmount: string;
    maxAmount: string;
}

const EMPTY_FILTERS: TransactionFiltersState = {
    type: "todos",
    categoryId: "",
    dateFrom: "",
    dateTo: "",
    search: "",
    accountId: "",
    source: "todas",
    minAmount: "",
    maxAmount: "",
};

export function useTransactions() {
    const [filters, setFilters] = useState<TransactionFiltersState>(EMPTY_FILTERS);
    const [page, setPage] = useState(1);
    const [pageSize, setSize] = useState(readPageSize);
    const [data, setData] = useState<Transaction[]>([]);
    const [total, setTotal] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Busca e valores só são enviados quando a digitação para.
    const [typed, setTyped] = useState({ search: "", minAmount: "", maxAmount: "" });
    useEffect(() => {
        const next = { search: filters.search, minAmount: filters.minAmount, maxAmount: filters.maxAmount };
        const timer = setTimeout(
            () => setTyped((prev) =>
                prev.search === next.search && prev.minAmount === next.minAmount && prev.maxAmount === next.maxAmount
                    ? prev
                    : next
            ),
            SEARCH_DEBOUNCE_MS
        );
        return () => clearTimeout(timer);
    }, [filters.search, filters.minAmount, filters.maxAmount]);

    /** Só a resposta do pedido mais recente vale. */
    const latestRequest = useRef(0);
    const { type, categoryId, dateFrom, dateTo, accountId, source } = filters;
    const { search, minAmount, maxAmount } = typed;
    const isRangeInvalid =
        Boolean(dateFrom && dateTo && dateFrom > dateTo) || getAmountRangeError(minAmount, maxAmount) !== undefined;

    const fetchList = useCallback(async () => {
        const request = ++latestRequest.current;
        setIsLoading(true);
        setError(null);
        if (isRangeInvalid) {
            setData([]);
            setTotal(0);
            setIsLoading(false);
            return;
        }
        try {
            const apiFilters: TransactionFilters = {
                type: type === "todos" ? undefined : type,
                categoryId: categoryId || undefined,
                startDate: dateFrom || undefined,
                endDate: dateTo || undefined,
                search: search || undefined,
                accountId: accountId || undefined,
                source: source === "todas" ? undefined : source,
                minAmount: minAmount ? Number(minAmount) : undefined,
                maxAmount: maxAmount ? Number(maxAmount) : undefined,
                page,
                pageSize,
            };
            const result = await transactionService.list(apiFilters);
            if (request !== latestRequest.current) return;
            // A página deixou de existir (ex. excluiu o único item dela): volta para a última.
            const lastPage = Math.max(1, Math.ceil(result.total / pageSize));
            if (page > lastPage) {
                setPage(lastPage);
                return;
            }
            setData(result.data);
            setTotal(result.total);
        } catch {
            if (request !== latestRequest.current) return;
            setError("Não foi possível carregar os lançamentos.");
        } finally {
            if (request === latestRequest.current) setIsLoading(false);
        }
    }, [type, categoryId, dateFrom, dateTo, isRangeInvalid, search, accountId, source, minAmount, maxAmount, page, pageSize]);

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
        Boolean(filters.search) ||
        Boolean(filters.accountId) ||
        filters.source !== "todas" ||
        Boolean(filters.minAmount) ||
        Boolean(filters.maxAmount);

    const updateFilters = (patch: Partial<TransactionFiltersState>) => {
        setFilters((prev) => ({ ...prev, ...patch }));
        setPage(1);
    };

    const clearFilters = () => {
        setFilters(EMPTY_FILTERS);
        setPage(1);
    };

    const setPageSize = (size: number) => {
        savePageSize(size);
        setSize(size);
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
        pageSize,
        setPageSize,
        data,
        total,
        isLoading,
        error,
        refetch: fetchList,
        removeTransaction,
    };
}
