import { api } from "@/services/api";
import type { Page, TransactionType } from "@/features/transacoes/types/transaction";

/** Regra de `GET /categories/rules`; `type` só existe na automática. */
export interface CategoryRule {
    id: string;
    /** Descrição normalizada pelo servidor. */
    description: string;
    categoryId: string;
    categoryName: string | null;
    type: TransactionType | null;
    auto: boolean;
    conflict: boolean;
    /** Com `false`, a regra é ignorada até a categoria voltar a valer. */
    categoryActive: boolean;
}

export const ruleService = {
    /** `page` começa em 0; sem `auto`, vêm automáticas e sugestões. */
    list: async (page: number, auto?: boolean): Promise<Page<CategoryRule>> => {
        const response = await api.get<Page<CategoryRule>>("/categories/rules", { params: { page, size: 20, auto } });
        return response.data;
    },

    remove: async (id: string): Promise<void> => {
        await api.delete(`/categories/rules/${id}`);
    },
};
