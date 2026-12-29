import { api } from "@/services/api";
import type {
    Category,
    CategorizeResult,
    SimilarTransactions,
    TransactionType,
    CreateTransactionPayload,
    Page,
    Transaction,
    TransactionFilters,
    TransactionListResult,
    UpdateTransactionPayload,
} from "@/features/transacoes/types/transaction";

// Tamanho de página alto o suficiente para trazer todas as categorias
// (padrão + próprias do usuário) em uma única chamada.
const CATEGORIES_PAGE_SIZE = 100;

export const transactionService = {
    listCategories: async (): Promise<Category[]> => {
        const response = await api.get<Page<Category>>("/categories", {
            params: { size: CATEGORIES_PAGE_SIZE },
        });
        return response.data?.content ?? [];
    },

    /** Id da categoria sugerida, ou `null`. O backend nunca a aplica sozinho. */
    suggestCategory: async (description: string, type?: TransactionType): Promise<string | null> => {
        const response = await api.post<{ suggestion: { categoryId: string } | null }>("/categories/suggest", {
            description,
            type,
        });
        return response.data?.suggestion?.categoryId ?? null;
    },

    list: async (filters: TransactionFilters = {}): Promise<TransactionListResult> => {
        const page = filters.page ?? 1;
        const size = filters.pageSize ?? 5;

        const response = await api.get<Page<Transaction>>("/transactions", {
            params: {
                startDate: filters.startDate,
                endDate: filters.endDate,
                categoryId: filters.categoryId,
                type: filters.type,
                source: filters.source,
                accountId: filters.accountId,
                minAmount: filters.minAmount,
                maxAmount: filters.maxAmount,
                search: filters.search,
                page: page - 1,
                size,
            },
        });

        return {
            data: response.data?.content ?? [],
            total: response.data?.totalElements ?? 0,
            page,
            pageSize: size,
        };
    },

    create: async (payload: CreateTransactionPayload): Promise<Transaction> => {
        const response = await api.post<Transaction>("/transactions", payload);
        return response.data;
    },

    update: async (id: string, payload: UpdateTransactionPayload): Promise<Transaction> => {
        const response = await api.patch<Transaction>(`/transactions/${id}`, payload);
        return response.data;
    },

    similar: async (id: string): Promise<SimilarTransactions> => {
        const response = await api.get<SimilarTransactions>(`/transactions/${id}/similar`);
        return response.data;
    },

    categorize: async (categoryId: string, transactionIds: string[]): Promise<CategorizeResult> => {
        const response = await api.post<CategorizeResult>("/transactions/categorize", {
            assignments: [{ categoryId, transactionIds }],
        });
        return response.data;
    },

    /** Próximas importações iguais à transação passam a receber a categoria. */
    authorizeRule: async (transactionId: string, categoryId: string): Promise<void> => {
        await api.post("/categories/rules", { transactionId, categoryId });
    },

    remove: async (id: string): Promise<void> => {
        await api.delete(`/transactions/${id}`);
    },
};
