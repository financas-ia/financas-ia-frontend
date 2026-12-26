import type { Category, Transaction, TransactionType } from "@/features/transacoes/types/transaction";

/** Mesma regra do backend: despesa não aceita categoria de receita, e vice-versa. */
export function isCategoryCompatible(category: Category, type: TransactionType | ""): boolean {
    if (!type || category.kind === "BOTH") return true;
    return category.kind === (type === "CREDIT" ? "INCOME" : "EXPENSE");
}

/**
 * Categorias oferecidas no formulário: ativas e compatíveis com o tipo, mais a
 * que o lançamento em edição já usa.
 */
export function selectableCategories(
    categories: Category[],
    type: TransactionType | "",
    editing: Transaction | null,
): Category[] {
    return categories.filter(
        (category) =>
            (category.id === editing?.categoryId && type === editing.type) ||
            (category.active && isCategoryCompatible(category, type)),
    );
}
