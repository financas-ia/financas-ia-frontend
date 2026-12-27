import { describe, expect, it } from "vitest";
import { splitSections } from "@/features/insights/utils/insightSections";

describe("splitSections", () => {
    it("separa por título em qualquer dos formatos", () => {
        const sections = splitSections(
            "## Resumo do mês\nTudo certo.\n**Pontos de atenção:**\n- Lazer\nComparação com o mês anterior:\nSubiu.\n**3. Sugestões práticas**\n1. Planeje",
        );

        expect(sections.map((s) => [s.title, s.kind])).toEqual([
            ["Resumo do mês", "summary"],
            ["Pontos de atenção", "attention"],
            ["Comparação com o mês anterior", "comparison"],
            ["Sugestões práticas", "tips"],
        ]);
    });

    it("mantém texto sem título e não trata frase com dois-pontos como título", () => {
        expect(splitSections("Os maiores pesos foram:\n- Moradia")).toEqual([
            { title: null, kind: "summary", body: "Os maiores pesos foram:\n- Moradia" },
        ]);
    });
});
