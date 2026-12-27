import { describe, expect, it } from "vitest";
import { searchInstitutions, toInstitutions } from "@/features/orcamentos/utils/institutions";

const list = toInstitutions([
    { id: 2, name: "Itaú Empresas", type: "BUSINESS_BANK" },
    { id: 1, name: "Nubank", type: "PERSONAL_BANK" },
    { id: 3, name: "Itaú", type: "PERSONAL_BANK" },
    { id: "x", name: "inválido" },
]);

describe("instituições", () => {
    it("ordena pessoa física primeiro e descarta itens sem identificação", () => {
        expect(list.map((item) => item.name)).toEqual(["Itaú", "Nubank", "Itaú Empresas"]);
    });

    it("busca sem diferenciar acentos", () => {
        expect(searchInstitutions(list, " itau ").map((item) => item.id)).toEqual([3, 2]);
    });
});
