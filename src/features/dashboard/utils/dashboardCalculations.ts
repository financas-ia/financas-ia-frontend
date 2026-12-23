import type {
    BudgetResponseDTO,
    CategorySlice,
    DashboardSummary,
    MonthlyRevenuePoint,
    WeekdayBudgetPoint,
} from "@/features/dashboard/types/dashboard";
import type { Transaction } from "@/features/transacoes/types/transaction";

const MONTH_LABELS = [
    "jan", "fev", "mar", "abr", "mai", "jun",
    "jul", "ago", "set", "out", "nov", "dez",
];

const WEEKDAY_LABELS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

/** É receita quando o tipo vindo do backend é exatamente `"CREDIT"`. */
export function isCredit(transaction: Transaction): boolean {
    return transaction.type === "CREDIT";
}

/** Chave `YYYY-MM` derivada de `date`, usada para agrupar por mês. */
export function monthKeyOf(isoDate: string): string {
    const date = new Date(isoDate);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    return `${year}-${month}`;
}

export function currentMonthKey(): string {
    return monthKeyOf(new Date().toISOString());
}

/**
 * Soma receitas/despesas do mês corrente e deriva o saldo líquido.
 *
 * `amount` já vem com sinal (débito negativo), mas `receitas` e `despesas`
 * são expostos como valores absolutos para exibição — por isso usa-se
 * `Math.abs` ao acumular, mantendo `saldoAtual = receitas - despesas` como
 * o saldo líquido do período.
 */
export function buildMonthSummaryFromTransactions(
    transactions: Transaction[]
): Pick<DashboardSummary, "saldoAtual" | "receitas" | "despesas"> {
    const thisMonth = currentMonthKey();
    let receitas = 0;
    let despesas = 0;

    for (const transaction of transactions) {
        if (monthKeyOf(transaction.date) !== thisMonth) continue;
        if (isCredit(transaction)) {
            receitas += Math.abs(transaction.amount);
        } else {
            despesas += Math.abs(transaction.amount);
        }
    }

    return { saldoAtual: receitas - despesas, receitas, despesas };
}

/** Converte o `monthYear` do backend (`MM/yyyy`) para a chave `yyyy-MM` usada em `currentMonthKey()`. */
function toIsoMonthKey(monthYear: string): string {
    const [month, year] = monthYear.split("/");
    return `${year}-${month}`;
}

/** Orçamento do mês corrente; se não houver, usa o mais recente disponível. */
export function pickCurrentOrLatestBudget(budgets: BudgetResponseDTO[]): BudgetResponseDTO | null {
    if (budgets.length === 0) return null;
    const thisMonth = currentMonthKey();
    const current = budgets.find((budget) => toIsoMonthKey(budget.monthYear) === thisMonth);
    if (current) return current;

    return [...budgets].sort((a, b) => (toIsoMonthKey(a.monthYear) < toIsoMonthKey(b.monthYear) ? 1 : -1))[0];
}

/**
 * "Economia" do mês: usa `expectedReturn` quando informado pelo backend;
 * caso contrário, deriva de `monthBudget - monthExpenses`. Sem um
 * `monthBudget` definido pelo usuário ainda, não há o que derivar.
 */
export function economyFromBudget(budget: BudgetResponseDTO | null): number {
    if (!budget) return 0;
    if (typeof budget.expectedReturn === "number" && !Number.isNaN(budget.expectedReturn)) {
        return budget.expectedReturn;
    }
    if (budget.monthBudget == null) return 0;
    return budget.monthBudget - budget.monthExpenses;
}

/** Receita mensal agrupada pelos últimos `monthsCount` meses presentes nos dados. */
export function buildMonthlyRevenue(
    transactions: Transaction[],
    monthsCount = 6
): MonthlyRevenuePoint[] {
    const totalsByMonth = new Map<string, number>();

    for (const transaction of transactions) {
        if (!isCredit(transaction)) continue;
        const key = monthKeyOf(transaction.date);
        totalsByMonth.set(key, (totalsByMonth.get(key) ?? 0) + Math.abs(transaction.amount));
    }

    const sortedKeys = [...totalsByMonth.keys()].sort();
    const lastKeys = sortedKeys.slice(-monthsCount);

    return lastKeys.map((key) => {
        const [, monthStr] = key.split("-");
        const monthIndex = Number(monthStr) - 1;
        return {
            key,
            label: MONTH_LABELS[monthIndex] ?? key,
            receita: totalsByMonth.get(key) ?? 0,
        };
    });
}

/** Débito/crédito por dia da semana, considerando os últimos 7 dias corridos. */
export function buildWeeklyBudget(transactions: Transaction[]): WeekdayBudgetPoint[] {
    const now = new Date();
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const totalsByWeekday = new Map<number, { debito: number; credito: number }>();

    for (const transaction of transactions) {
        const date = new Date(transaction.date);
        if (date < sevenDaysAgo || date > now) continue;

        const weekday = date.getDay();
        const entry = totalsByWeekday.get(weekday) ?? { debito: 0, credito: 0 };
        if (isCredit(transaction)) {
            entry.credito += Math.abs(transaction.amount);
        } else {
            entry.debito += Math.abs(transaction.amount);
        }
        totalsByWeekday.set(weekday, entry);
    }

    const points: WeekdayBudgetPoint[] = [];
    for (let offset = 6; offset >= 0; offset -= 1) {
        const day = new Date(now);
        day.setDate(now.getDate() - offset);
        const weekday = day.getDay();
        const totals = totalsByWeekday.get(weekday) ?? { debito: 0, credito: 0 };
        points.push({ label: WEEKDAY_LABELS[weekday], debito: totals.debito, credito: totals.credito });
    }

    return points;
}

/**
 * Agrupa as transações de débito já carregadas por `categoryName`, somando
 * o valor absoluto de cada lançamento — representa gastos por categoria no
 * donut do dashboard. Substitui as antigas N chamadas a
 * `/transactional/calculate` (uma por categoria), que deixaram de existir
 * com a migração para `GET /transactions`.
 */
export function buildCategoryBreakdown(transactions: Transaction[]): CategorySlice[] {
    const thisMonth = currentMonthKey();
    const totalsByCategory = new Map<string, number>();

    for (const transaction of transactions) {
        if (monthKeyOf(transaction.date) !== thisMonth) continue;
        if (isCredit(transaction)) continue;
        const category = transaction.categoryName;
        totalsByCategory.set(category, (totalsByCategory.get(category) ?? 0) + Math.abs(transaction.amount));
    }

    return [...totalsByCategory.entries()]
        .filter(([, total]) => total > 0)
        .map(([category, total]) => ({ category, total }))
        .sort((a, b) => b.total - a.total);
}

/** Primeiro e último dia do mês corrente, no formato `YYYY-MM-DD`. */
export function currentMonthRange(): { startDate: string; endDate: string } {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return { startDate: toIsoDate(start), endDate: toIsoDate(end) };
}

function toIsoDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

/**
 * Cor determinística por categoria, derivada de um hash simples do nome —
 * garante que a mesma categoria sempre receba a mesma cor no donut, sem
 * precisar de um mapa fixo por categoria (que não existe hoje no backend).
 */
const CHART_PALETTE = [
    "var(--color-primary)",
    "var(--color-success)",
    "var(--color-danger)",
    "#F59E0B",
    "#0EA5E9",
    "#EC4899",
    "#14B8A6",
    "var(--color-light)",
];

/** Formata uma data ISO (com offset) vinda da API no padrão `dd/MM/yyyy`. */
export function formatIsoDateBR(isoDate: string): string {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return isoDate;
    return date.toLocaleDateString("pt-BR");
}

export function colorForCategory(category: string): string {
    let hash = 0;
    for (let index = 0; index < category.length; index += 1) {
        hash = (hash * 31 + category.charCodeAt(index)) % CHART_PALETTE.length;
    }
    return CHART_PALETTE[Math.abs(hash)];
}
