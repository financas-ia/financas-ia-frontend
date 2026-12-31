import { describe, expect, it } from "vitest";
import { parseReply, splitLabel } from "@/features/chatbot/utils/formatReply";

describe("parseReply", () => {
    it("separa título, parágrafo, listas e negrito", () => {
        const blocks = parseReply("## Resumo\nVocê gastou **R$ 10**.\n\n- Moradia\n- Lazer\n1. Primeiro");

        expect(blocks.map((block) => block.type)).toEqual(["heading", "paragraph", "list", "list"]);
        expect(blocks[1]).toMatchObject({ parts: [{ bold: false }, { text: "R$\u00a010", bold: true }, { bold: false }] });
        expect(blocks[2]).toMatchObject({ ordered: false, items: [[{ text: "Moradia" }], [{ text: "Lazer" }]] });
        expect(blocks[3]).toMatchObject({ ordered: true });
    });

    it("separa o rótulo do valor nos itens de lista", () => {
        const items = (reply: string) => {
            const [block] = parseReply(reply);
            return block.type === "list" ? block.items.map(splitLabel) : [];
        };

        expect(items("- **Preço:** R$ 10\n- **Setor**: Energia")).toEqual([
            { label: "Preço:", value: [{ text: "R$\u00a010", bold: false }] },
            { label: "Setor:", value: [{ text: "Energia", bold: false }] },
        ]);
        expect(items("- **Atenção** ao limite\n- Gasto de **R$ 5**\n- **Total:**")).toEqual([null, null, null]);
    });

    it("trata a linha toda em negrito como título", () => {
        const blocks = parseReply("**Previsão de gastos:**\n**Total**: R$ 10\n**Um** e **dois**");

        expect(blocks.map((block) => block.type)).toEqual(["heading", "paragraph"]);
        expect(blocks[0]).toMatchObject({ parts: [{ text: "Previsão de gastos", bold: false }] });
    });

    it("mantém HTML como texto", () => {
        expect(parseReply("<img src=x>")).toEqual([{ type: "paragraph", parts: [{ text: "<img src=x>", bold: false }] }]);
    });
});
