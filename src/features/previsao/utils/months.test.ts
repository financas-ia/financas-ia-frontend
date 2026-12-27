import { describe, expect, it } from "vitest";
import { isAllowedMonth, monthLimits } from "@/features/previsao/utils/months";

const TODAY = new Date(2026, 11, 26);

describe("limites de mês da previsão", () => {
    it("vai de 2000 até 12 meses à frente", () => {
        expect(monthLimits(TODAY)).toEqual({ min: "2000-01", max: "2027-12" });
        expect(isAllowedMonth("2027-12", TODAY)).toBe(true);
        expect(isAllowedMonth("2028-01", TODAY)).toBe(false);
        expect(isAllowedMonth("1999-12", TODAY)).toBe(false);
        expect(isAllowedMonth("dezembro", TODAY)).toBe(false);
    });
});
