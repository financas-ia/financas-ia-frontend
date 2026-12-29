import { describe, expect, it } from "vitest";
import { subjectForPath } from "@/features/chatbot/utils/subjects";

describe("assunto do assistente", () => {
    it("abre em investimentos só dentro do módulo de investimentos", () => {
        expect(subjectForPath("/investimentos/carteira")).toBe("investimentos");
        expect(subjectForPath("/dashboard")).toBe("gastos");
        expect(subjectForPath("/transacoes")).toBe("gastos");
    });
});
