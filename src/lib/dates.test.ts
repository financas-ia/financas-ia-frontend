import { describe, expect, it } from "vitest";
import { addDays, brToIso, isoToBr, maskDate, monthGrid } from "@/lib/dates";

describe("datas do calendário", () => {
    it("aplica a máscara enquanto a pessoa digita", () => {
        expect(maskDate("0512")).toBe("05/12");
        expect(maskDate("05122026999")).toBe("05/12/2026");
    });

    it("converte entre o formato da tela e o da API", () => {
        expect(brToIso("05/12/2026")).toBe("2026-12-05");
        expect(isoToBr("2026-12-05")).toBe("05/12/2026");
        expect(brToIso("31/02/2026")).toBeNull();
        expect(brToIso("05/12/20")).toBeNull();
    });

    it("soma dias atravessando o ano", () => {
        expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    });

    it("alinha o primeiro dia à coluna da semana", () => {
        const grid = monthGrid("2026-12");
        // 1º de dezembro de 2026 é uma terça-feira.
        expect(grid.slice(0, 3)).toEqual([null, null, "2026-12-01"]);
        expect(grid.at(-1)).toBe("2026-12-31");
    });
});
