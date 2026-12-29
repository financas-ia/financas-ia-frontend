import type {
    CategoryRuleState,
    CautionReason,
    SimilarTransactions,
    Transaction,
} from "@/features/transacoes/types/transaction";

export const CAUTION_TEXT: Record<CautionReason, string> = {
    VAGUE: "A descrição é genérica e pode reunir gastos diferentes.",
    TRANSFER: "Transferências com a mesma descrição podem ter motivos diferentes.",
    MARKETPLACE: "Compras por intermediadores podem ser de tipos diferentes.",
    CONFLICT: "Você já usou categorias diferentes para esta descrição.",
};

/** Só vale perguntar quando um lançamento importado mudou para uma categoria que não seja "Outros". */
export function shouldOfferSimilar(previous: Transaction | null, saved: Transaction): boolean {
    return (
        previous !== null &&
        saved.source === "PLUGGY" &&
        saved.categoryId !== previous.categoryId &&
        saved.categoryName !== "Outros"
    );
}

export interface SimilarOffer {
    similar: SimilarTransactions;
    /** Perguntar se as próximas importações também recebem a categoria. */
    offerFuture: boolean;
    /** Regra automática que a correção acabou de pausar. */
    pausedRule: CategoryRuleState | null;
}

/** O que há para perguntar depois da correção; `null` quando não há nada. */
export function buildOffer(similar: SimilarTransactions, saved: Transaction): SimilarOffer | null {
    const items = similar.items.filter((item) => item.id !== saved.id);
    const rule = similar.autoApply?.rule ?? null;
    // Na regra pausada a categoria antiga é mantida; numa simples sugestão ela já vem trocada pela nova.
    const pausedRule = rule && rule.conflict && !rule.active && rule.categoryId !== saved.categoryId ? rule : null;
    const alreadyAutomatic = rule?.active === true && rule.categoryId === saved.categoryId;
    const offerFuture = !pausedRule && !alreadyAutomatic && similar.autoApply?.eligible === true;

    if (items.length === 0 && !offerFuture && !pausedRule) return null;
    return {
        similar: { ...similar, items, total: similar.total - (similar.items.length - items.length) },
        offerFuture,
        pausedRule,
    };
}

export function resultMessage(applied: number, skipped: number): string {
    const done =
        applied === 0 ? "Nenhum lançamento foi alterado." : applied === 1 ? "1 lançamento atualizado." : `${applied} lançamentos atualizados.`;
    if (skipped === 0) return done;
    return `${done} ${skipped === 1 ? "1 foi ignorado" : `${skipped} foram ignorados`} porque já tinha${skipped === 1 ? "" : "m"} mudado.`;
}
