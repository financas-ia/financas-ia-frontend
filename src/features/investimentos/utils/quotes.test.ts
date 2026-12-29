import { describe, expect, it } from "vitest";
import type { Quote } from "@/features/investimentos/services/portfolio.service";
import { quoteDetails } from "@/features/investimentos/utils/quotes";

const quoted: Quote = {
    code: "PETR4", name: "Petrobras PN", quantity: 10, price: 38.5, marketValue: 385,
    quotedAt: "2026-12-23", source: "brapi.dev",
};

const values = (quote: Quote) =>
    Object.fromEntries(quoteDetails(quote).map(({ label, value }) => [label, value.replace(/\s/g, " ")]));

describe("cotações", () => {
    it("mostra quantidade, preço, valor estimado, data e fonte", () => {
        expect(values(quoted)).toEqual({
            Quantidade: "10",
            "Preço": "R$ 38,50",
            "Valor estimado": "R$ 385,00",
            "Data da cotação": "23/12/2026",
            Fonte: "brapi.dev",
        });
    });

    it("avisa que não há cotação em vez de mostrar zero", () => {
        const quote = { ...quoted, price: null, marketValue: null, quotedAt: null, source: null };
        expect(values(quote)).toEqual({ Quantidade: "10", "Preço": "Cotação ainda não disponível" });
    });

    it("não inventa valor quando o banco não informou a quantidade", () => {
        const result = values({ ...quoted, quantity: null, marketValue: null });
        expect(result.Quantidade).toBe("Não informado");
        expect(result["Valor estimado"]).toBe("Não informado");
        expect(result["Preço"]).toBe("R$ 38,50");
    });
});
