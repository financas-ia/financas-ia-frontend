import { describe, expect, it } from "vitest";
import { classify, totalsOf } from "@/features/dashboard/utils/dashboardCalculations";
import {
    buildCategorySpend,
    buildCumulativeSpend,
    buildTopExpenses,
} from "@/features/dashboard/utils/dashboardInsights";
import type { Transaction, TransactionCountsAs } from "@/features/transacoes/types/transaction";

const NOW = new Date(2026, 11, 20);

function tx(amount: number, countsAs?: TransactionCountsAs, categoryName = "Compras"): Transaction {
    return {
        id: `${amount}-${countsAs}-${categoryName}`,
        description: "Lançamento",
        amount,
        type: amount < 0 ? "DEBIT" : "CREDIT",
        countsAs,
        date: "2026-12-10T12:00:00-03:00",
        monthYear: "12/2026",
        source: "PLUGGY",
        categoryId: categoryName,
        categoryName,
        categoryOverridden: false,
        accountId: null,
    };
}

describe("totais conforme countsAs", () => {
    it("ignora transferência entre contas próprias", () => {
        expect(totalsOf([tx(-1000, "NONE"), tx(1000, "NONE")])).toEqual({ receitas: 0, despesas: 0 });
    });

    it("conta a compra uma vez, sem somar o pagamento da fatura", () => {
        expect(totalsOf([tx(-100, "EXPENSE"), tx(-100, "NONE")]).despesas).toBe(100);
    });

    it("abate o estorno da despesa sem mexer na receita", () => {
        expect(totalsOf([tx(-100, "EXPENSE"), tx(30, "EXPENSE")])).toEqual({ receitas: 0, despesas: 70 });
    });

    it("não deixa a despesa negativa, nem descarta o estorno antes da compra", () => {
        expect(totalsOf([tx(150, "EXPENSE"), tx(-100, "EXPENSE")]).despesas).toBe(0);
        expect(totalsOf([tx(30, "EXPENSE"), tx(-100, "EXPENSE")]).despesas).toBe(70);
        expect(buildCumulativeSpend([tx(30, "EXPENSE")], NOW)[19].atual).toBe(0);
    });

    it("esconde categoria com valor líquido zero ou negativo", () => {
        const list = [tx(-50, "EXPENSE", "Lazer"), tx(50, "EXPENSE", "Lazer"), tx(-10, "EXPENSE", "Saúde")];
        expect(buildCategorySpend(list, NOW).map((item) => item.category)).toEqual(["Saúde"]);
    });

    it("lista em maiores gastos só despesa de valor negativo", () => {
        const list = [tx(-10, "EXPENSE"), tx(30, "EXPENSE"), tx(-500, "NONE")];
        expect(buildTopExpenses(list, 5, NOW).map((item) => item.amount)).toEqual([-10]);
    });

    it("usa o type quando o servidor não manda countsAs", () => {
        expect(classify(tx(-40))).toEqual({ kind: "EXPENSE", value: 40 });
        expect(classify(tx(40))).toEqual({ kind: "INCOME", value: 40 });
    });
});
