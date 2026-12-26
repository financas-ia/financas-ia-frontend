import { describe, expect, it } from "vitest";
import { calculateEconomy } from "@/features/dashboard/utils/dashboardCalculations";
import { normalizePhone } from "@/lib/validators";

describe("calculateEconomy", () => {
    it("usa o que sobra do orçamento e, sem ele, o saldo do mês", () => {
        expect(calculateEconomy({ monthBudget: 1000, monthExpenses: 1200, percent: 120 }, 500)).toBe(-200);
        expect(calculateEconomy(null, 500)).toBe(500);
    });
});

describe("normalizePhone", () => {
    it("remove a máscara e preserva o código do país", () => {
        expect(normalizePhone("(11) 99999-9999")).toBe("11999999999");
        expect(normalizePhone("+55 11 99999-9999")).toBe("+5511999999999");
    });
});
