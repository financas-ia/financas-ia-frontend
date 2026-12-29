import { afterEach, describe, expect, it, vi } from "vitest";
import { ruleService } from "@/features/configuracoes/services/rule.service";
import { api } from "@/services/api";

describe("ruleService", () => {
    afterEach(() => vi.restoreAllMocks());

    it("pede a página e o filtro ao servidor", async () => {
        const get = vi.spyOn(api, "get").mockResolvedValue({ data: { content: [] } });
        await ruleService.list(2, true);
        expect(get).toHaveBeenCalledWith("/categories/rules", { params: { page: 2, size: 20, auto: true } });
    });

    it("remove a regra pelo id", async () => {
        const remove = vi.spyOn(api, "delete").mockResolvedValue({});
        await ruleService.remove("r1");
        expect(remove).toHaveBeenCalledWith("/categories/rules/r1");
    });
});
