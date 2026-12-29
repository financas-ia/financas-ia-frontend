import { describe, expect, it } from "vitest";
import { resultMessage, shouldOfferSimilar, withoutTransaction } from "@/features/transacoes/utils/similar";
import type { SimilarTransactions, Transaction } from "@/features/transacoes/types/transaction";

const transaction = (over: Partial<Transaction>) =>
    ({ id: "a", source: "PLUGGY", categoryId: "outros", categoryName: "Outros", ...over }) as Transaction;

const similar = (ids: string[]): SimilarTransactions => ({
    total: ids.length,
    truncated: false,
    preselected: true,
    caution: null,
    items: ids.map((id) => ({ id, date: "2026-12-01", amount: -10, description: "NETFLIX", account: null })),
});

describe("shouldOfferSimilar", () => {
    const lazer = transaction({ categoryId: "lazer", categoryName: "Lazer" });

    it("oferece quando um importado muda de categoria", () => {
        expect(shouldOfferSimilar(transaction({}), lazer)).toBe(true);
    });

    it("não oferece em lançamento novo, manual, sem troca ou para Outros", () => {
        expect(shouldOfferSimilar(null, lazer)).toBe(false);
        expect(shouldOfferSimilar(transaction({}), { ...lazer, source: "MANUAL" })).toBe(false);
        expect(shouldOfferSimilar(lazer, lazer)).toBe(false);
        expect(shouldOfferSimilar(lazer, transaction({}))).toBe(false);
    });
});

describe("withoutTransaction", () => {
    it("remove o lançamento corrigido e ajusta o total", () => {
        expect(withoutTransaction(similar(["a", "b"]), "a")?.total).toBe(1);
    });

    it("devolve null quando não há iguais", () => {
        expect(withoutTransaction(similar(["a"]), "a")).toBeNull();
    });
});

describe("resultMessage", () => {
    it("conta aplicados e ignorados", () => {
        expect(resultMessage(3, 0)).toBe("3 lançamentos atualizados.");
        expect(resultMessage(1, 2)).toBe("1 lançamento atualizado. 2 foram ignorados porque já tinham mudado.");
    });
});
