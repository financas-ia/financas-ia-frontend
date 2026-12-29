import { describe, expect, it } from "vitest";
import {
    FULL,
    initialPercents,
    isPercentTyping,
    keepUnchanged,
    sumHundredths,
    sumMessage,
    type AssetClass,
} from "@/features/investimentos/utils/simulation";

describe("simulador", () => {
    it("aceita 33,33 + 33,33 + 33,34", () => {
        expect(
            sumHundredths({ FIXED_INCOME: "33,33", EQUITIES: "33.33", REAL_ESTATE_FUNDS: "33,34", OTHER: "" }),
        ).toBe(FULL);
    });

    it("ajusta a maior classe quando o arredondamento não fecha em 100", () => {
        const percents = initialPercents([
            { code: "FIXED_INCOME", percent: 33.34 },
            { code: "EQUITIES", percent: 33.34 },
            { code: "OTHER", percent: 33.34 },
        ]);
        expect(sumHundredths(percents)).toBe(FULL);
        expect(percents.REAL_ESTATE_FUNDS).toBe("0");
    });

    describe("classes não alteradas", () => {
        const current = [
            { code: "FIXED_INCOME", percent: 26.75 },
            { code: "EQUITIES", percent: 26.75 },
            { code: "REAL_ESTATE_FUNDS", percent: 1.58 },
            { code: "OTHER", percent: 44.92 },
        ];
        const item = (assetClass: AssetClass, before: number, percent: number, after: number) => ({
            assetClass,
            label: assetClass,
            currentAmount: before,
            currentPercent: percent,
            simulatedAmount: after,
            simulatedPercent: percent,
            difference: Math.round((after - before) * 100) / 100,
        });
        const server = {
            currentTotal: 7477.79,
            simulatedTotal: 7477.79,
            disclaimer: "",
            classes: [
                item("FIXED_INCOME", 2000, 26.75, 2000.31),
                item("EQUITIES", 2000, 26.75, 2000.31),
                item("REAL_ESTATE_FUNDS", 118.4, 1.58, 118.15),
                item("OTHER", 3359.39, 44.92, 3359.02),
            ],
        };
        const initial = initialPercents(current);

        it("não mostra diferença quando nada muda", () => {
            const result = keepUnchanged(server, initial, initial);
            expect(result.classes.map((c) => c.difference)).toEqual([0, 0, 0, 0]);
            expect(result.classes[3].simulatedAmount).toBe(3359.39);
        });

        it("fecha o total nas classes alteradas", () => {
            const percents = { ...initial, FIXED_INCOME: "36,75", OTHER: "34,92" };
            const result = keepUnchanged(server, percents, initial);
            expect(result.classes[1].difference).toBe(0);
            expect(result.classes[2].difference).toBe(0);
            const total = result.classes.reduce((sum, c) => sum + c.simulatedAmount, 0);
            expect(total).toBeCloseTo(7477.79, 2);
        });

        it("mantém a resposta do servidor quando o total é outro", () => {
            const other = { ...server, simulatedTotal: 10000 };
            expect(keepUnchanged(other, initial, initial)).toBe(other);
        });
    });

    it("começa zerado com a carteira vazia", () => {
        expect(sumHundredths(initialPercents([]))).toBe(0);
    });

    it("diz quanto falta ou sobra", () => {
        expect(sumMessage(9950)).toBe("Faltam 0,5% para 100%.");
        expect(sumMessage(11000)).toBe("Sobram 10% acima de 100%.");
    });

    it("recusa mais de duas casas e texto", () => {
        expect(isPercentTyping("12,345")).toBe(false);
        expect(isPercentTyping("-1")).toBe(false);
        expect(isPercentTyping("12,")).toBe(true);
    });
});
