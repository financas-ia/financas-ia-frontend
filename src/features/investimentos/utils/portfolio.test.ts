import { describe, expect, it } from "vitest";
import { formatProfit, positionDetails, typeLabel } from "@/features/investimentos/utils/portfolio";
import type { Position } from "@/features/investimentos/services/portfolio.service";

const empty: Position = {
    id: "1", type: "FIXED_INCOME", subtype: null, code: null, name: "CDB", issuer: null, balance: 100,
    amountOriginal: null, amountProfit: null, quantity: null, unitValue: null, rate: null, rateType: null,
    fixedAnnualRate: null, dueDate: null, referenceDate: null, updatedAt: null,
};

const plain = (text: string) => text.replace(/\s/g, " ");

describe("carteira", () => {
    it("não troca valor não informado por zero", () => {
        expect(formatProfit(null)).toBe("Não informado");
        expect(plain(formatProfit(0))).toBe("R$ 0,00");
    });

    it("escreve o sinal do rendimento no texto", () => {
        expect(plain(formatProfit(10))).toBe("+R$ 10,00");
        expect(plain(formatProfit(-10))).toBe("-R$ 10,00");
    });

    it("usa Outros para tipo desconhecido", () => {
        expect(typeLabel("NOVO")).toBe("Outros");
    });

    it("omite as linhas de campos nulos", () => {
        expect(positionDetails(empty)).toEqual([
            { label: "Valor aplicado", value: "Não informado" },
            { label: "Rendimento", value: "Não informado" },
            { label: "Tipo", value: "Renda fixa" },
        ]);
    });

    it("mostra a taxa sobre o índice e o vencimento", () => {
        const details = positionDetails({ ...empty, rate: 110, rateType: "CDI", dueDate: "2028-03-01" });
        expect(details).toContainEqual({ label: "Taxa contratada", value: "110% do CDI" });
        expect(details).toContainEqual({ label: "Vencimento", value: "01/03/2028" });
    });
});
