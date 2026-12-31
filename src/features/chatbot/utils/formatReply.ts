/** Trecho de texto; `bold` para o que veio entre `**`. */
export interface TextPart {
    text: string;
    bold: boolean;
}

export type ReplyBlock =
    | { type: "paragraph" | "heading"; parts: TextPart[] }
    | { type: "list"; ordered: boolean; items: TextPart[][] };

function toParts(text: string): TextPart[] {
    // Espaço que não quebra, para o "R$" não se separar do valor.
    return text
        .replace(/R\$ (?=-?\d)/g, "R$\u00a0")
        .split(/\*\*(.+?)\*\*/g)
        .map((piece, index) => ({ text: piece, bold: index % 2 === 1 }))
        .filter((part) => part.text !== "");
}

/**
 * Separa um item no formato `**Rótulo:** valor` (ou `**Rótulo**: valor`).
 * Devolve `null` quando o item não segue o formato.
 */
export function splitLabel(parts: TextPart[]): { label: string; value: TextPart[] } | null {
    const [first, second, ...rest] = parts;
    if (!first?.bold || !second) return null;

    const inside = first.text.trimEnd().endsWith(":");
    if (!inside && !second.text.startsWith(":")) return null;

    const head = { ...second, text: (inside ? second.text : second.text.slice(1)).trimStart() };
    const value = head.text ? [head, ...rest] : rest;
    if (!value.length) return null;

    return { label: inside ? first.text.trimEnd() : `${first.text}:`, value };
}

/**
 * Interpreta o Markdown simples que as respostas costumam trazer (títulos,
 * listas e negrito). O resultado é texto puro, nunca HTML.
 */
export function parseReply(reply: string): ReplyBlock[] {
    const blocks: ReplyBlock[] = [];
    let paragraph: string[] = [];

    const flush = () => {
        if (paragraph.length) blocks.push({ type: "paragraph", parts: toParts(paragraph.join("\n")) });
        paragraph = [];
    };

    for (const raw of reply.split(/\r?\n/)) {
        const line = raw.trim();
        const item = /^(?:([-*•])|(\d+)[.)])\s+(.*)$/.exec(line);
        // Uma linha toda em negrito também faz papel de título.
        const heading = /^#{1,6}\s+(.*)$/.exec(line) ?? /^\*\*((?:(?!\*\*).)+?):?\*\*:?$/.exec(line);

        if (!line) {
            flush();
        } else if (item) {
            flush();
            const ordered = item[2] !== undefined;
            const last = blocks.at(-1);
            if (last?.type === "list" && last.ordered === ordered) last.items.push(toParts(item[3]));
            else blocks.push({ type: "list", ordered, items: [toParts(item[3])] });
        } else if (heading) {
            flush();
            blocks.push({ type: "heading", parts: toParts(heading[1]) });
        } else {
            paragraph.push(line);
        }
    }
    flush();
    return blocks;
}
