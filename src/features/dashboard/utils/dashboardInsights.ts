import type { Transaction } from "@/features/transacoes/types/transaction";
import { classify, monthKeyOf, totalsOf } from "@/features/dashboard/utils/dashboardCalculations";

export interface MonthTotals {
    receitas: number;
    despesas: number;
}

export interface MonthlyFlowPoint extends MonthTotals {
    key: string;
    label: string;
}

export interface CumulativePoint {
    day: number;
    /** `null` depois de hoje: o mês ainda está em andamento. */
    atual: number | null;
    /** `null` quando o mês anterior é mais curto. */
    anterior: number | null;
}

export interface CategorySpend {
    category: string;
    total: number;
    /** Gasto na categoria no mês anterior, até o mesmo dia. */
    previous: number;
}

export interface Comparison {
    /** Este mês até hoje. */
    current: MonthTotals;
    /** Mês anterior até o mesmo dia. */
    previous: MonthTotals;
    /** Ex.: "que em novembro até o dia 26". */
    label: string;
}

const MONTH_LABELS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

function monthStart(now: Date, offset: number): Date {
    return new Date(now.getFullYear(), now.getMonth() + offset, 1);
}

function keyOf(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function daysInMonth(date: Date): number {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

function inMonthUpTo(transactions: Transaction[], month: string, lastDay: number): Transaction[] {
    return transactions.filter((t) => monthKeyOf(t.date) === month && new Date(t.date).getDate() <= lastDay);
}

/** Compara o mês até hoje com o anterior até o mesmo dia, para não comparar mês parcial com mês cheio. */
export function buildComparison(transactions: Transaction[], now = new Date()): Comparison {
    const day = now.getDate();
    const previousMonth = monthStart(now, -1);
    const name = previousMonth.toLocaleDateString("pt-BR", { month: "long" });
    return {
        current: totalsOf(inMonthUpTo(transactions, keyOf(now), day)),
        previous: totalsOf(inMonthUpTo(transactions, keyOf(previousMonth), day)),
        label: `que em ${name} até o dia ${Math.min(day, daysInMonth(previousMonth))}`,
    };
}

/** Receitas e despesas dos últimos meses, a partir do primeiro com lançamentos. */
export function buildMonthlyFlow(transactions: Transaction[], months = 6, now = new Date()): MonthlyFlowPoint[] {
    const points = Array.from({ length: months }, (_, index) => {
        const date = monthStart(now, index - months + 1);
        const key = keyOf(date);
        return { key, label: MONTH_LABELS[date.getMonth()], ...totalsOf(inMonthUpTo(transactions, key, 31)) };
    });
    const first = points.findIndex((point) => point.receitas > 0 || point.despesas > 0);
    return first === -1 ? [] : points.slice(first);
}

/** Despesa acumulada dia a dia, neste mês e no anterior. */
export function buildCumulativeSpend(transactions: Transaction[], now = new Date()): CumulativePoint[] {
    const previousMonth = monthStart(now, -1);
    const perDay = (month: string) => {
        const totals = new Map<number, number>();
        for (const t of transactions) {
            const { kind, value } = classify(t);
            if (kind !== "EXPENSE" || monthKeyOf(t.date) !== month) continue;
            const day = new Date(t.date).getDate();
            totals.set(day, (totals.get(day) ?? 0) + value);
        }
        return totals;
    };
    const current = perDay(keyOf(now));
    const previous = perDay(keyOf(previousMonth));
    const length = Math.max(daysInMonth(now), daysInMonth(previousMonth));
    let currentSum = 0;
    let previousSum = 0;

    return Array.from({ length }, (_, index) => {
        const day = index + 1;
        currentSum += current.get(day) ?? 0;
        previousSum += previous.get(day) ?? 0;
        return {
            day,
            atual: day <= now.getDate() ? Math.max(0, currentSum) : null,
            anterior: previous.size > 0 && day <= daysInMonth(previousMonth) ? Math.max(0, previousSum) : null,
        };
    });
}

/** Despesas do mês por categoria, da maior para a menor. */
export function buildCategorySpend(transactions: Transaction[], now = new Date()): CategorySpend[] {
    const sum = (list: Transaction[]) => {
        const totals = new Map<string, number>();
        for (const t of list) {
            const { kind, value } = classify(t);
            if (kind !== "EXPENSE") continue;
            totals.set(t.categoryName, (totals.get(t.categoryName) ?? 0) + value);
        }
        return totals;
    };
    const current = sum(inMonthUpTo(transactions, keyOf(now), 31));
    const previous = sum(inMonthUpTo(transactions, keyOf(monthStart(now, -1)), now.getDate()));

    return [...current]
        .filter(([, total]) => total > 0)
        .map(([category, total]) => ({ category, total, previous: Math.max(0, previous.get(category) ?? 0) }))
        .sort((a, b) => b.total - a.total);
}

export function buildTopExpenses(transactions: Transaction[], count = 5, now = new Date()): Transaction[] {
    return inMonthUpTo(transactions, keyOf(now), 31)
        .filter((t) => {
            const { kind, value } = classify(t);
            return kind === "EXPENSE" && value > 0;
        })
        .sort((a, b) => classify(b).value - classify(a).value)
        .slice(0, count);
}

/** Média diária até hoje e o total do mês caso o ritmo se mantenha. */
export function buildSpendingPace(spentToDate: number, now = new Date()): { dailyAverage: number; projection: number } {
    const dailyAverage = spentToDate / now.getDate();
    return { dailyAverage, projection: dailyAverage * daysInMonth(now) };
}

/**
 * Trecho previsto do ritmo de gastos: sai do total de hoje e chega, no último
 * dia, ao mesmo valor de `buildSpendingPace`. `null` antes de hoje.
 */
export function buildForecastLine(data: CumulativePoint[], now = new Date()): (CumulativePoint & { previsto: number | null })[] {
    const today = now.getDate();
    const lastDay = daysInMonth(now);
    const spent = data[today - 1]?.atual ?? 0;
    const { projection } = buildSpendingPace(spent, now);
    const hasForecast = spent > 0 && today < lastDay;

    return data.map((point) => ({
        ...point,
        previsto:
            hasForecast && point.day >= today && point.day <= lastDay
                ? spent + ((projection - spent) * (point.day - today)) / (lastDay - today)
                : null,
    }));
}
