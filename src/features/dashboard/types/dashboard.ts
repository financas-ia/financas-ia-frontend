/**
 * Tipos do contrato real da API consumida pelo Dashboard (RF-05).
 *
 * As transações consumidas pelo Dashboard usam o mesmo contrato unificado
 * (`GET /transactions`, `TransactionDetailDTO`) já adotado pela feature de
 * Transações — por isso reaproveitamos `Transaction` em vez de duplicar o
 * tipo aqui. `/budget` continua retornando uma página no formato padrão do
 * Spring Data (`Page<T>`), aqui representada por `SpringPage<T>`.
 */
import type {
    CategorySpend,
    Comparison,
    CumulativePoint,
    MonthlyFlowPoint,
} from "@/features/dashboard/utils/dashboardInsights";
import type { Transaction } from "@/features/transacoes/types/transaction";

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

export interface BudgetResponseDTO {
    id: string;
    /** Nulo até o usuário definir um orçamento para o mês (o registro já existe, criado automaticamente). */
    monthBudget: number | null;
    monthForecast: number;
    monthExpenses: number;
    expectedReturn: number;
    /** Formato `MM/yyyy` (ex. `"12/2026"`), não `YYYY-MM`. */
    monthYear: string;
    createdAt: string;
    updatedAt: string;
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
    recentTransactions: Transaction[];
    monthIncome: Transaction[];
    monthExpenses: Transaction[];
    monthlyFlow: MonthlyFlowPoint[];
    cumulativeSpend: CumulativePoint[];
    comparison: Comparison;
    topExpenses: Transaction[];
    weeklyBudget: WeekdayBudgetPoint[];
    categorySpend: CategorySpend[];
    budgetUsage: BudgetUsage | null;
    hasAnyData: boolean;
}
