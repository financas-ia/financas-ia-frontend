import { describe, expect, it } from "vitest";
import { formatChange, formatMarketPrice, readMarketParams } from "@/features/investimentos/utils/market";

describe("explorar ativos", () => {
    it("não transforma preço ou variação ausentes em zero", () => {
        expect(formatMarketPrice(null)).toBe("Preço não informado");
        expect(formatChange(null)).toBe("Não informado");
    });

    it("põe o sinal da variação no texto", () => {
        expect(formatChange(0.24)).toBe("+0,24%");
        expect(formatChange(-1.5)).toBe("−1,5%");
        expect(formatChange(0)).toBe("0%");
    });

    it("lê a URL e ignora valores inválidos", () => {
        expect(readMarketParams(new URLSearchParams("busca=petr&tipo=STOCK&pagina=3"))).toEqual({
            search: "petr",
            type: "STOCK",
            page: 2,
        });
        expect(readMarketParams(new URLSearchParams("tipo=CRIPTO&pagina=-1"))).toEqual({
            search: "",
            type: "",
            page: 0,
        });
    });
});
