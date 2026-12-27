import type { CategoryKind } from "@/features/transacoes/types/transaction";

export const KIND_LABEL: Record<CategoryKind, string> = {
    EXPENSE: "Despesa",
    INCOME: "Receita",
    BOTH: "Receita e despesa",
};
