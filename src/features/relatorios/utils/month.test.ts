import { describe, expect, it } from "vitest";
import { currentReportMonth, isReportMonth } from "@/features/relatorios/utils/month";

// 31/12/2026 22h em São Paulo, já 2027 em UTC.
const NOW = new Date("2027-01-01T01:00:00Z");

describe("mês do relatório", () => {
    it("usa o fuso de São Paulo para o mês atual", () => {
        expect(currentReportMonth(NOW)).toBe("2026-12");
    });

    it("aceita de 01/2000 até o mês atual", () => {
        expect(isReportMonth("2000-01", NOW)).toBe(true);
        expect(isReportMonth("2026-12", NOW)).toBe(true);
        expect(isReportMonth("2027-01", NOW)).toBe(false);
        expect(isReportMonth("1999-12", NOW)).toBe(false);
        expect(isReportMonth("", NOW)).toBe(false);
        expect(isReportMonth("2026-13", NOW)).toBe(false);
    });
});
