import { describe, expect, it } from "vitest";
import { countIds, onlyApplied, toAssignments } from "@/features/transacoes/utils/organize";

const choices = [
    { categoryId: "lazer", transactionIds: ["a", "b"] },
    { categoryId: "saude", transactionIds: ["c"] },
    { categoryId: "lazer", transactionIds: ["d"] },
    { categoryId: "casa", transactionIds: [] },
];

describe("toAssignments", () => {
    it("junta por categoria e descarta grupos sem lançamento marcado", () => {
        expect(toAssignments(choices)).toEqual([
            { categoryId: "lazer", transactionIds: ["a", "b", "d"] },
            { categoryId: "saude", transactionIds: ["c"] },
        ]);
        expect(countIds(toAssignments(choices))).toBe(4);
    });
});

describe("onlyApplied", () => {
    it("mantém só o que o servidor aplicou", () => {
        expect(onlyApplied(toAssignments(choices), ["b"])).toEqual([{ categoryId: "lazer", transactionIds: ["b"] }]);
    });
});
