import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/services/api";
import { explanationStore } from "@/features/investimentos/services/explanation.store";

vi.mock("@/services/api", () => ({ api: { get: vi.fn(), post: vi.fn() } }));

const data = { analysis: { observations: [] }, explanations: [{ code: "CLASSES", text: "texto" }] };

describe("explanationStore", () => {
    beforeEach(() => vi.mocked(api.post).mockReset());

    it("faz um pedido só, com limite de 60 s, e guarda a resposta da própria conta", async () => {
        vi.mocked(api.post).mockResolvedValue({ data });

        const first = explanationStore.request("ana");
        expect(explanationStore.get("ana").isLoading).toBe(true);
        await Promise.all([first, explanationStore.request("ana")]);

        expect(api.post).toHaveBeenCalledTimes(1);
        expect(api.post).toHaveBeenCalledWith("/ia/investments/analysis", undefined, { timeout: 60_000 });
        expect(explanationStore.get("ana")).toMatchObject({ isLoading: false, result: data, error: null });
        expect(explanationStore.get("bia").result).toBeNull();
    });

    it("mantém a explicação anterior quando um novo pedido falha", async () => {
        vi.mocked(api.post).mockResolvedValueOnce({ data }).mockRejectedValueOnce(new Error("rede"));

        await explanationStore.request("caio");
        await explanationStore.request("caio");

        expect(explanationStore.get("caio")).toMatchObject({ result: data, error: { kind: "unavailable" } });
    });
});
