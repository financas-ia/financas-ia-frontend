import { describe, expect, it } from "vitest";
import { parseReply } from "@/features/chatbot/utils/formatReply";

describe("parseReply", () => {
    it("separa título, parágrafo, listas e negrito", () => {
        const blocks = parseReply("## Resumo\nVocê gastou **R$ 10**.\n\n- Moradia\n- Lazer\n1. Primeiro");

        expect(blocks.map((block) => block.type)).toEqual(["heading", "paragraph", "list", "list"]);
        expect(blocks[1]).toMatchObject({ parts: [{ bold: false }, { text: "R$ 10", bold: true }, { bold: false }] });
        expect(blocks[2]).toMatchObject({ ordered: false, items: [[{ text: "Moradia" }], [{ text: "Lazer" }]] });
        expect(blocks[3]).toMatchObject({ ordered: true });
    });

    it("mantém HTML como texto", () => {
        expect(parseReply("<img src=x>")).toEqual([{ type: "paragraph", parts: [{ text: "<img src=x>", bold: false }] }]);
    });
});
