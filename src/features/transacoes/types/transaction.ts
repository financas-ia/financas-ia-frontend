export type TransactionType = "receita" | "despesa";

export interface Category {
    id: string;
    label: string;
    /** Nome de ícone reconhecido por `getCategoryIcon` (`src/lib/icons.ts`). */
    icon: string;
}

export interface Transaction {
    id: string;
    type: TransactionType;
    amount: number;
    description: string;
    categoryId: string;
    /** Data de competência no formato `yyyy-MM-dd`. */
    date: string;
}

export interface TransactionFilters {
    type?: TransactionType;
    categoryId?: string;
    dateFrom?: string;
    dateTo?: string;
    search?: string;
    page?: number;
    pageSize?: number;
}

export interface TransactionListResult {
    data: Transaction[];
    total: number;
    page: number;
    pageSize: number;
}

export type TransactionPayload = Omit<Transaction, "id">;
