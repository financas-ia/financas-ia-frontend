import type { Assignment } from "@/features/transacoes/services/uncategorized.service";
import type { SimilarTransaction } from "@/features/transacoes/types/transaction";

/** Máximo de lançamentos por aplicação no servidor. */
export const APPLY_LIMIT = 500;

/** Junta os grupos que vão para a mesma categoria. */
export function toAssignments(choices: Assignment[]): Assignment[] {
    const byCategory = new Map<string, string[]>();
    for (const { categoryId, transactionIds } of choices) {
        if (transactionIds.length === 0) continue;
        byCategory.set(categoryId, [...(byCategory.get(categoryId) ?? []), ...transactionIds]);
    }
    return [...byCategory].map(([categoryId, transactionIds]) => ({ categoryId, transactionIds }));
}

export function countIds(assignments: Assignment[]): number {
    return assignments.reduce((total, assignment) => total + assignment.transactionIds.length, 0);
}

/** Só o que o servidor confirmou que mudou pode ser desfeito. */
export function onlyApplied(assignments: Assignment[], appliedIds: string[]): Assignment[] {
    const applied = new Set(appliedIds);
    return toAssignments(
        assignments.map((a) => ({ ...a, transactionIds: a.transactionIds.filter((id) => applied.has(id)) })),
    );
}

/** O que a pessoa decidiu sobre um grupo. */
export interface GroupChoice {
    categoryId: string;
    /** Criar regra para as próximas importações. */
    future: boolean;
    open: boolean;
    /** `undefined` até a lista ser carregada. */
    items?: SimilarTransaction[];
    selected?: Set<string>;
    failed?: boolean;
}

export const EMPTY_CHOICE: GroupChoice = { categoryId: "", future: false, open: false };
