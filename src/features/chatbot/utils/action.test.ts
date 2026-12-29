import { describe, expect, it } from "vitest";
import { actionLink } from "@/features/chatbot/utils/action";

describe("actionLink", () => {
    it("leva à revisão com a quantidade", () => {
        expect(actionLink({ type: "REVIEW_UNCATEGORIZED", count: 12 })).toEqual({
            to: "/transacoes/organizar",
            label: "Revisar 12 lançamentos em Outros",
        });
    });

    it("ignora ação ausente, desconhecida ou sem lançamentos", () => {
        expect(actionLink(undefined)).toBeNull();
        expect(actionLink({ type: "OUTRA", count: 3 })).toBeNull();
        expect(actionLink({ type: "REVIEW_UNCATEGORIZED", count: 0 })).toBeNull();
    });
});
