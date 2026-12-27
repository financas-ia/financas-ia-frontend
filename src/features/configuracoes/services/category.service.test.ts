import { describe, expect, it, vi } from "vitest";
import { categoryService } from "@/features/configuracoes/services/category.service";
import { api } from "@/services/api";

vi.mock("@/services/api", () => ({ api: { get: vi.fn() } }));

describe("categoryService.listAll", () => {
    it("junta as ativas e as inativas", async () => {
        vi.mocked(api.get).mockImplementation(async (_url, config) => ({
            data: { content: [{ id: config?.params.active ? "ativa" : "inativa" }] },
        }));

        const result = await categoryService.listAll();

        expect(result.map((category) => category.id)).toEqual(["ativa", "inativa"]);
    });
});
