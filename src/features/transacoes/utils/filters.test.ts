import { describe, expect, it, vi } from "vitest";
import { api } from "@/services/api";
import { transactionService } from "@/features/transacoes/services/transaction.service";
import { getAmountRangeError } from "@/features/transacoes/utils/filters";

vi.mock("@/services/api", () => ({ api: { get: vi.fn() } }));

describe("filtros de lançamentos", () => {
    it("recusa só a faixa em que o mínimo passa do máximo", () => {
        expect(getAmountRangeError("10.00", "9.99")).toContain("menor que o mínimo");
        expect(getAmountRangeError("10.00", "10.00")).toBeUndefined();
        expect(getAmountRangeError("10.00", "")).toBeUndefined();
    });

    it("envia conta, origem e valores combinados", async () => {
        vi.mocked(api.get).mockResolvedValueOnce({ data: { content: [], totalElements: 0 } });
        await transactionService.list({ accountId: "a", source: "PLUGGY", minAmount: 10, maxAmount: 20 });
        expect(api.get).toHaveBeenCalledWith("/transactions", {
            params: expect.objectContaining({ accountId: "a", source: "PLUGGY", minAmount: 10, maxAmount: 20, page: 0 }),
        });
    });
});
