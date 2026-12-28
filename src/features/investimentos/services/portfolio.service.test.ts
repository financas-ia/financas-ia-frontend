import { describe, expect, it, vi } from "vitest";
import { portfolioService } from "@/features/investimentos/services/portfolio.service";
import { api } from "@/services/api";

vi.mock("@/services/api", () => ({ api: { get: vi.fn() } }));

describe("portfolioService.quotes", () => {
    it("consulta a rota de cotações e devolve o corpo", async () => {
        const data = { quotes: [], incomplete: false };
        vi.mocked(api.get).mockResolvedValue({ data });

        await expect(portfolioService.quotes()).resolves.toEqual(data);
        expect(api.get).toHaveBeenCalledExactlyOnceWith("/investments/quotes");
    });
});
