/** Tipo do lançamento, conforme `TransactionType` do backend. */
export type TransactionType = "DEBIT" | "CREDIT";

/** Em qual total o lançamento entra; `NONE` cobre transferência própria e pagamento de fatura. */
export type TransactionCountsAs = "EXPENSE" | "INCOME" | "NONE";

/** Origem do lançamento: digitado manualmente ou importado via Pluggy. */
export type TransactionSource = "MANUAL" | "PLUGGY";

/** Classificação de uma categoria quanto ao tipo de lançamento que aceita. */
export type CategoryKind = "INCOME" | "EXPENSE" | "BOTH";

/** Labels em português para apresentação; uso restrito à camada de UI. */
export const TRANSACTION_TYPE_LABEL: Record<TransactionType, string> = {
    DEBIT: "Despesa",
    CREDIT: "Receita",
};

/** Categoria retornada por `GET /categories` (`CategoryResponseDTO`). */
export interface Category {
    id: string;
    name: string;
    /** Nome de ícone reconhecido por `getCategoryIcon` (`src/lib/icons.ts`). */
    icon: string;
    kind: CategoryKind;
    active: boolean;
    defaultCategory: boolean;
}

/** Lançamento retornado pelo backend (`TransactionDetailDTO`). `amount` já vem com sinal. */
export interface Transaction {
    id: string;
    description: string;
    amount: number;
    type: TransactionType;
    /** Ausente enquanto o servidor não for atualizado; aí vale o `type`. */
    countsAs?: TransactionCountsAs;
    /** Data/hora no formato `OffsetDateTime` ISO-8601 (ex. `2026-12-05T12:00:00-03:00`). */
    date: string;
    monthYear: string;
    source: TransactionSource;
    categoryId: string;
    categoryName: string;
    categoryOverridden: boolean;
    /** Categoria dada por regra automática; ausente em servidor sem as regras. */
    categoryByRule?: boolean;
    accountId: string | null;
}

/** Filtros aceitos por `GET /transactions`; todos opcionais. */
export interface TransactionFilters {
    /** `yyyy-MM-dd` */
    startDate?: string;
    /** `yyyy-MM-dd` */
    endDate?: string;
    categoryId?: string;
    type?: TransactionType;
    source?: TransactionSource;
    accountId?: string;
    minAmount?: number;
    maxAmount?: number;
    search?: string;
    /** Página 1-based (convertida para 0-based na chamada ao backend). */
    page?: number;
    pageSize?: number;
}

export interface TransactionListResult {
    data: Transaction[];
    total: number;
    page: number;
    pageSize: number;
}

/** Corpo de `POST /transactions` (`CreateTransactionDTO`); `amount` sempre positivo. */
export interface CreateTransactionPayload {
    description: string;
    amount: number;
    type: TransactionType;
    date: string;
    categoryId: string;
}

/** Corpo de `PATCH /transactions/{id}` (`UpdateTransactionDTO`); todos os campos opcionais. */
export type UpdateTransactionPayload = Partial<CreateTransactionPayload>;

/** Motivo para não marcar os iguais de antemão (`CautionReason`). */
export type CautionReason = "VAGUE" | "TRANSFER" | "MARKETPLACE" | "CONFLICT";

export interface SimilarTransaction {
    id: string;
    date: string;
    /** Com sinal. */
    amount: number;
    description: string;
    account: string | null;
}

/** Resposta de `GET /transactions/{id}/similar`: os iguais ainda em "Outros". */
export interface SimilarTransactions {
    total: number;
    truncated: boolean;
    preselected: boolean;
    caution: CautionReason | null;
    items: SimilarTransaction[];
    /** Ausente enquanto o servidor não tiver as regras automáticas. */
    autoApply?: AutoApply;
}

/** Regra guardada para a descrição; `active` diz se ela se aplica sozinha. */
export interface CategoryRuleState {
    id: string;
    categoryId: string;
    active: boolean;
    conflict: boolean;
    categoryActive: boolean;
}

export interface AutoApply {
    /** A descrição pode virar regra automática. */
    eligible: boolean;
    reason: CautionReason | null;
    rule: CategoryRuleState | null;
}

/** Resposta de `POST /transactions/categorize`. */
export interface CategorizeResult {
    applied: number;
    skipped: number;
    appliedIds: string[];
}

/** Página no formato padrão do Spring Data (`Page<T>`). */
export interface Page<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
}
