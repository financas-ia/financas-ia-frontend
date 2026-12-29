import { api } from "@/services/api";
import type { CategorizeResult, CautionReason, TransactionType } from "@/features/transacoes/types/transaction";

export interface CategorySuggestion {
    categoryId: string;
    categoryName: string;
}

/** Lançamentos em "Outros" com a mesma descrição e tipo. */
export interface UncategorizedGroup {
    /** O mais recente do grupo; os demais vêm de `similar` a partir dele. */
    sampleTransactionId: string;
    description: string;
    type: TransactionType;
    count: number;
    /** Soma com sinal. */
    totalAmount: number;
    firstDate: string;
    lastDate: string;
    caution: CautionReason | null;
    /** Só de regra já aprendida. */
    suggestion: CategorySuggestion | null;
}

export interface UncategorizedGroups {
    content: UncategorizedGroup[];
    number: number;
    totalElements: number;
    totalPages: number;
    /** Havia mais lançamentos do que o servidor analisa de uma vez. */
    truncated: boolean;
}

export interface UncategorizedSuggestions {
    suggestions: { sampleTransactionId: string; suggestion: CategorySuggestion | null }[];
    aiAvailable: boolean;
}

export interface Assignment {
    categoryId: string;
    transactionIds: string[];
}

export const uncategorizedService = {
    /** `page` começa em 0. */
    groups: async (page: number): Promise<UncategorizedGroups> => {
        const response = await api.get<UncategorizedGroups>("/transactions/uncategorized/groups", {
            params: { page, size: 20 },
        });
        return response.data;
    },

    suggest: async (sampleTransactionIds: string[]): Promise<UncategorizedSuggestions> => {
        const response = await api.post<UncategorizedSuggestions>("/transactions/uncategorized/suggestions", {
            sampleTransactionIds,
        });
        return response.data;
    },

    apply: async (assignments: Assignment[]): Promise<CategorizeResult> => {
        const response = await api.post<CategorizeResult>("/transactions/categorize", { assignments });
        return response.data;
    },

    undo: async (assignments: Assignment[]): Promise<CategorizeResult> => {
        const response = await api.post<CategorizeResult>("/transactions/categorize/undo", { assignments });
        return response.data;
    },
};
