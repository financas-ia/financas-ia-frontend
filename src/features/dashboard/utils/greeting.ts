import type { DashboardData } from "@/features/dashboard/types/dashboard";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";

/** Percentual do orçamento a partir do qual vale avisar. */
const BUDGET_WARNING_PERCENT = 80;

export function getGreeting(firstName: string, now = new Date()): string {
    const hour = now.getHours();
    const period = hour >= 5 && hour < 12 ? "Bom dia" : hour >= 12 && hour < 18 ? "Boa tarde" : "Boa noite";
    return firstName ? `${period}, ${firstName}` : period;
}

/** Frase sobre o momento do mês; sem dados, só apresenta a tela. */
export function getMonthHeadline(data: DashboardData | null, now = new Date()): string {
    const month = now.toLocaleDateString("pt-BR", { month: "long" });
    if (!data || !data.hasAnyData) return `Acompanhe aqui as suas finanças de ${month}.`;

    const { summary, budgetUsage } = data;
    if (budgetUsage && budgetUsage.monthExpenses > budgetUsage.monthBudget) {
        const excess = formatCurrencyBRL(budgetUsage.monthExpenses - budgetUsage.monthBudget);
        return `Os gastos de ${month} passaram do orçamento em ${excess}.`;
    }
    if (budgetUsage && budgetUsage.percent >= BUDGET_WARNING_PERCENT) {
        return `Você já usou ${Math.floor(budgetUsage.percent)}% do orçamento de ${month}.`;
    }
    if (summary.receitas === 0 && summary.despesas === 0) {
        return `Ainda não há lançamentos em ${month}.`;
    }
    if (summary.saldoAtual < 0) {
        return `Em ${month}, as despesas estão ${formatCurrencyBRL(-summary.saldoAtual)} acima das receitas.`;
    }
    if (summary.saldoAtual > 0) {
        return `Em ${month}, sobraram ${formatCurrencyBRL(summary.saldoAtual)} até agora.`;
    }
    return `Em ${month}, receitas e despesas estão empatadas.`;
}
