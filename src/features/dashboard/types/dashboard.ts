/**
 * Tipos do contrato real da API consumida pelo Dashboard (RF-05).
 *
 * Observações sobre o contrato (confirmadas com o time de backend):
 * - `/transactional` e `/budget` retornam uma página no formato padrão do
 *   Spring Data (`Page<T>`), aqui representada por `SpringPage<T>`.
 * - O DTO de transação expõe `category`/`type` como strings livres (não há
 *   enum fechado no front). Assumimos, com base no fluxo de sincronização
 *   via Pluggy (`pluggyTransactionsId`), que `type` segue a convenção da
 *   própria Pluggy: `"CREDIT"` para entradas (receita) e `"DEBIT"` para
 *   saídas (despesa). Qualquer outro valor é tratado como despesa por
 *   segurança (heurística conservadora).
 * - O campo `MonthYear` (com "M" maiúsculo) é um bug de serialização já
 *   conhecido do backend — por isso não confiamos nele para os cálculos do
 *   dashboard; o mês/ano de cada transação é sempre derivado de `date`.
 */

export interface SpringPage<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
    first?: boolean;
    last?: boolean;
    empty?: boolean;
}

export type ApiTransactionType = "CREDIT" | "DEBIT" | string;

export interface TransactionApiDTO {
    id: string;
    pluggyTransactionsId?: string;
    description: string;
    amount: number;
    /** ISO 8601 com offset, ex.: `2026-12-05T10:00:00-03:00`. */
    date: string;
    category: string;
    type: ApiTransactionType;
    /** Bug de serialização conhecido do backend — não usar para cálculos. */
    MonthYear?: string;
    monthYear?: string;
}

export interface TransactionalCategoryAmountDTO {
    category: string;
    SUM: number;
    AVG: number | null;
}

export interface BudgetResponseDTO {
    id: string;
    monthBudget: number;
    monthForecast: number;
    monthExpenses: number;
    expectedReturn: number;
    /** Assumido no formato `YYYY-MM`. */
    monthYear: string;
    createdAt: string;
    updatedAt: string;
}

export interface CategorySlice {
    category: string;
    total: number;
}

export interface MonthlyRevenuePoint {
    /** Chave `YYYY-MM`, usada para ordenação cronológica. */
    key: string;
    /** Rótulo curto exibido no eixo X, ex.: `"dez"`. */
    label: string;
    receita: number;
}

export interface WeekdayBudgetPoint {
    label: string;
    debito: number;
    credito: number;
}

export interface DashboardSummary {
    saldoAtual: number;
    receitas: number;
    despesas: number;
    economia: number;
}

export interface BudgetUsage {
    monthBudget: number;
    monthExpenses: number;
    percent: number;
}

export interface DashboardData {
    summary: DashboardSummary;
    recentTransactions: TransactionApiDTO[];
    monthlyRevenue: MonthlyRevenuePoint[];
    weeklyBudget: WeekdayBudgetPoint[];
    categoryBreakdown: CategorySlice[];
    budgetUsage: BudgetUsage | null;
    hasAnyData: boolean;
}
