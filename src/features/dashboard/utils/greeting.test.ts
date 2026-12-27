import { describe, expect, it } from "vitest";
import { getGreeting, getMonthHeadline } from "@/features/dashboard/utils/greeting";
import type { DashboardData } from "@/features/dashboard/types/dashboard";

const NOW = new Date(2026, 11, 26, 9);

function data(receitas: number, despesas: number, monthBudget?: number): DashboardData {
    return {
        hasAnyData: true,
        summary: { receitas, despesas, saldoAtual: receitas - despesas, economia: 0 },
        budgetUsage: monthBudget
            ? { monthBudget, monthExpenses: despesas, percent: (despesas / monthBudget) * 100 }
            : null,
    } as DashboardData;
}

describe("saudação do dashboard", () => {
    it("muda com o horário", () => {
        expect(getGreeting("Ana", NOW)).toBe("Bom dia, Ana");
        expect(getGreeting("Ana", new Date(2026, 11, 26, 15))).toBe("Boa tarde, Ana");
        expect(getGreeting("", new Date(2026, 11, 26, 2))).toBe("Boa noite");
    });

    it("resume o momento do mês, priorizando o orçamento", () => {
        expect(getMonthHeadline(data(5000, 1200, 1000), NOW)).toContain("passaram do orçamento");
        expect(getMonthHeadline(data(5000, 850, 1000), NOW)).toContain("85% do orçamento");
        expect(getMonthHeadline(data(1000, 1500), NOW)).toContain("acima das receitas");
        expect(getMonthHeadline(data(5000, 1000), NOW)).toContain("sobraram");
        expect(getMonthHeadline(data(0, 0), NOW)).toContain("Ainda não há lançamentos em dezembro");
        expect(getMonthHeadline(null, NOW)).toContain("finanças de dezembro");
    });
});
