import { describe, expect, it } from "vitest";
import { selectableCategories } from "@/features/transacoes/utils/categories";
import type { Category } from "@/features/transacoes/types/transaction";

const category = (id: string, kind: Category["kind"], active = true): Category =>
    ({ id, name: id, icon: "", kind, active, defaultCategory: true });

const all = [category("mercado", "EXPENSE"), category("salario", "INCOME"), category("outros", "BOTH"), category("antiga", "EXPENSE", false)];

describe("selectableCategories", () => {
    it("oferece só as ativas compatíveis com o tipo", () => {
        expect(selectableCategories(all, "DEBIT", null).map((c) => c.id)).toEqual(["mercado", "outros"]);
        expect(selectableCategories(all, "CREDIT", null).map((c) => c.id)).toEqual(["salario", "outros"]);
    });
});
