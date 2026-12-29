import { describe, expect, it } from "vitest";
import {
    buildCategorySpend,
    buildComparison,
    buildCumulativeSpend,
    buildForecastLine,
    buildMonthlyFlow,
    buildSpendingPace,
} from "@/features/dashboard/utils/dashboardInsights";
import type { Transaction } from "@/features/transacoes/types/transaction";

const NOW = new Date(2026, 11, 10, 12);

function tx(date: string, amount: number, categoryName = "Mercado"): Transaction {
    return { date: `${date}T12:00:00-03:00`, amount, type: amount > 0 ? "CREDIT" : "DEBIT", categoryName } as Transaction;
}

const LIST = [tx("2026-12-20", -500), tx("2026-12-05", -200), tx("2026-12-01", 1000), tx("2026-11-08", -100), tx("2026-11-25", -900)];

describe("indicadores do dashboard", () => {
    it("compara com o mês anterior até o mesmo dia", () => {
        const comparison = buildComparison(LIST, NOW);
        expect(comparison.current).toEqual({ receitas: 1000, despesas: 200 });
        expect(comparison.previous).toEqual({ receitas: 0, despesas: 100 });
        expect(comparison.label).toBe("que em novembro até o dia 10");
    });

    it("monta o fluxo mensal a partir do primeiro mês com dados", () => {
        expect(buildMonthlyFlow(LIST, 6, NOW).map((p) => [p.label, p.receitas, p.despesas])).toEqual([
            ["nov", 0, 1000],
            ["dez", 1000, 700],
        ]);
    });

    it("acumula o gasto e para em hoje", () => {
        const points = buildCumulativeSpend(LIST, NOW);
        expect(points).toHaveLength(31);
        expect(points[9]).toEqual({ day: 10, atual: 200, anterior: 100 });
        expect(points[10].atual).toBeNull();
        expect(points[30].anterior).toBeNull();
    });

    it("ordena categorias e calcula o ritmo", () => {
        expect(buildCategorySpend(LIST, NOW)).toEqual([{ category: "Mercado", total: 700, previous: 100 }]);
        expect(buildSpendingPace(200, NOW)).toEqual({ dailyAverage: 20, projection: 620 });
    });
});

describe("previsão no ritmo de gastos", () => {
    it("começa no total de hoje e termina no valor projetado", () => {
        const line = buildForecastLine(buildCumulativeSpend(LIST, NOW), NOW);

        expect(line[8].previsto).toBeNull();
        expect(line[9].previsto).toBe(200);
        expect(line[30].previsto).toBeCloseTo(buildSpendingPace(200, NOW).projection);
    });

    it("não prevê nada sem gasto no mês", () => {
        const line = buildForecastLine(buildCumulativeSpend([], NOW), NOW);

        expect(line.every((point) => point.previsto === null)).toBe(true);
    });
});
