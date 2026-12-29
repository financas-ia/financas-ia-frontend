import { describe, expect, it } from "vitest";
import { findByTyping } from "@/lib/typeahead";

const LABELS = ["Alimentação", "Saúde", "Salário", "Supermercado"];

describe("findByTyping", () => {
    it("ignora acento e caixa", () => {
        expect(findByTyping(LABELS, "sau", 0)).toBe(1);
        expect(findByTyping(LABELS, "sal", 0)).toBe(2);
    });

    it("percorre as opções ao repetir a letra", () => {
        expect(findByTyping(LABELS, "s", 1)).toBe(2);
        expect(findByTyping(LABELS, "ss", 2)).toBe(3);
        expect(findByTyping(LABELS, "s", 3)).toBe(1);
    });

    it("avisa quando nada combina", () => {
        expect(findByTyping(LABELS, "z", 0)).toBe(-1);
    });
});
