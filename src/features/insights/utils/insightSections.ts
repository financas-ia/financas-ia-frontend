export type SectionKind = "summary" | "attention" | "comparison" | "tips";

export interface InsightSection {
    title: string | null;
    kind: SectionKind;
    /** Texto da seção, ainda com a marcação simples (listas e negrito). */
    body: string;
}

// Título pode vir como `## Título`, `**Título**` ou "Sugestões práticas:" numa linha própria.
const HEADINGS = [
    /^#{1,6}\s+(.+)$/,
    /^\*\*([^*]{2,60})\*\*:?$/,
    /^(?:\d+[.)]\s*)?((?:resumo|pontos? de atenção|principais pontos|comparação|sugest|dicas)[^.!?]{0,50}):$/i,
];

function headingOf(line: string): string | null {
    for (const pattern of HEADINGS) {
        const match = pattern.exec(line);
        if (match) return match[1].replace(/\*\*/g, "").replace(/^\d+[.)]\s*/, "").replace(/:$/, "").trim();
    }
    return null;
}

function kindOf(title: string | null): SectionKind {
    if (/atenção|alerta|cuidado/i.test(title ?? "")) return "attention";
    if (/compara/i.test(title ?? "")) return "comparison";
    if (/sugest|dica|recomenda/i.test(title ?? "")) return "tips";
    return "summary";
}

/** Divide o texto corrido do resumo em blocos com título, para leitura em partes. */
export function splitSections(text: string): InsightSection[] {
    const sections: { title: string | null; lines: string[] }[] = [{ title: null, lines: [] }];
    for (const line of text.split(/\r?\n/)) {
        const title = headingOf(line.trim());
        if (title) sections.push({ title, lines: [] });
        else sections[sections.length - 1].lines.push(line);
    }
    return sections
        .map(({ title, lines }) => ({ title, kind: kindOf(title), body: lines.join("\n").trim() }))
        .filter((section) => section.body);
}
