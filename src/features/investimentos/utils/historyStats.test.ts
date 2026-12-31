import { describe, expect, it } from "vitest";
import { historyStats } from "@/features/investimentos/utils/history";

describe("historyStats", () => {
    it("calcula variações, mínima e máxima com data", () => {
        const stats = historyStats([
            { date: "2026-10-01", close: 50 },
            { date: "2026-11-20", close: 40 },
            { date: "2026-12-21", close: 44 },
        ]);

        expect(stats.periodChange).toBeCloseTo(-12);
        expect(stats.monthChange).toBeCloseTo(10);
        expect(stats.min).toEqual({ date: "2026-11-20", close: 40 });
        expect(stats.max).toEqual({ date: "2026-10-01", close: 50 });
    });

    it("sem base de cálculo, devolve nulo em vez de zero", () => {
        const stats = historyStats([{ date: "2026-12-21", close: 44 }]);

        expect(stats.periodChange).toBeNull();
        expect(stats.monthChange).toBeNull();
    });
});
