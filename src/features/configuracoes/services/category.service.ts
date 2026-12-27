import { api } from "@/services/api";
import type { Category, CategoryKind } from "@/features/transacoes/types/transaction";

export interface CategoryInput {
    name: string;
    icon: string;
    kind: CategoryKind;
}

async function listByStatus(active: boolean): Promise<Category[]> {
    const response = await api.get<{ content: Category[] }>("/categories", { params: { active, size: 100 } });
    return response.data?.content ?? [];
}

export const categoryService = {
    /** Padrão e próprias, ativas e inativas (o backend lista um estado por vez). */
    listAll: async (): Promise<Category[]> => {
        const [active, inactive] = await Promise.all([listByStatus(true), listByStatus(false)]);
        return [...active, ...inactive];
    },

    create: async (input: CategoryInput): Promise<void> => {
        await api.post("/categories", input);
    },

    /** O tipo não muda depois de criada. */
    update: async (id: string, changes: { name?: string; icon?: string; active?: boolean }): Promise<void> => {
        await api.patch(`/categories/${id}`, changes);
    },

    /** Devolve o estado final: em uso, a categoria só é inativada (`active: false`). */
    remove: async (id: string): Promise<Category> => {
        const response = await api.delete<Category>(`/categories/${id}`);
        return response.data;
    },
};
