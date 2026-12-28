import { describe, expect, it } from "vitest";
import {
    FULL,
    initialPercents,
    isPercentTyping,
    sumHundredths,
    sumMessage,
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
