import { afterEach, describe, expect, it, vi } from "vitest";
import { readPageSize, savePageSize } from "@/features/transacoes/utils/pageSize";

afterEach(() => vi.unstubAllGlobals());

describe("itens por página", () => {
    it("usa 10 quando não há escolha válida", () => {
        vi.stubGlobal("localStorage", { getItem: () => "5", setItem: vi.fn() });
        expect(readPageSize()).toBe(10);
    });

    it("guarda e devolve a escolha", () => {
        const store = new Map<string, string>();
        vi.stubGlobal("localStorage", {
            getItem: (key: string) => store.get(key) ?? null,
            setItem: (key: string, value: string) => store.set(key, value),
        });
        savePageSize(50);
        expect(readPageSize()).toBe(50);
    });
});
