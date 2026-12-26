import { afterEach, describe, expect, it, vi } from "vitest";
import { api } from "@/services/api";
import { budgetService, currentMonthYear } from "@/features/orcamentos/services/budget.service";

afterEach(() => vi.restoreAllMocks());

describe("budgetService", () => {
    it("formata o mês no padrão do backend", () => {
        expect(currentMonthYear(new Date(2027, 0, 15))).toBe("01/2027");
    });

    it("soma as despesas de todas as páginas", async () => {
        const get = vi.spyOn(api, "get")
            .mockResolvedValueOnce({ data: { content: [{ amount: -10.1 }, { amount: -0.2 }], totalPages: 2 } })
            .mockResolvedValueOnce({ data: { content: [{ amount: -5 }], totalPages: 2 } });

        await expect(budgetService.getMonthExpenses()).resolves.toBe(15.3);
        expect(get).toHaveBeenCalledTimes(2);
    });
});
