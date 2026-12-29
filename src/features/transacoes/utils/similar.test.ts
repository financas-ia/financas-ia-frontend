import { describe, expect, it } from "vitest";
import { buildOffer, resultMessage, shouldOfferSimilar } from "@/features/transacoes/utils/similar";
import type { CategoryRuleState, SimilarTransactions, Transaction } from "@/features/transacoes/types/transaction";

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

describe("buildOffer", () => {
    const lazer = transaction({ categoryId: "lazer", categoryName: "Lazer" });
    const rule = (over: Partial<CategoryRuleState>): CategoryRuleState => ({
        id: "r",
        categoryId: "saude",
        active: false,
        conflict: true,
        categoryActive: true,
        ...over,
    });
    const withRule = (ids: string[], eligible: boolean, current: CategoryRuleState | null) => ({
        ...similar(ids),
        autoApply: { eligible, reason: null, rule: current },
    });

    it("remove o lançamento corrigido e ajusta o total", () => {
        expect(buildOffer(similar(["a", "b"]), lazer)?.similar.total).toBe(1);
    });

    it("não pergunta nada sem iguais nem regra a oferecer", () => {
        expect(buildOffer(similar(["a"]), lazer)).toBeNull();
    });

    it("oferece as próximas mesmo sem iguais", () => {
        expect(buildOffer(withRule(["a"], true, null), lazer)?.offerFuture).toBe(true);
    });

    it("pergunta sobre a regra automática que foi pausada", () => {
        const offer = buildOffer(withRule(["a"], false, rule({})), lazer);
        expect(offer?.pausedRule?.categoryId).toBe("saude");
        expect(offer?.offerFuture).toBe(false);
    });

    it("não trata como pausa uma sugestão que já mudou de categoria", () => {
        expect(buildOffer(withRule(["a"], false, rule({ categoryId: "lazer" })), lazer)).toBeNull();
    });

    it("não oferece de novo uma regra já automática", () => {
        const current = rule({ categoryId: "lazer", active: true, conflict: false });
        expect(buildOffer(withRule(["a"], true, current), lazer)).toBeNull();
    });
});

describe("resultMessage", () => {
    it("conta aplicados e ignorados", () => {
        expect(resultMessage(3, 0)).toBe("3 lançamentos atualizados.");
        expect(resultMessage(1, 2)).toBe("1 lançamento atualizado. 2 foram ignorados porque já tinham mudado.");
    });
});
