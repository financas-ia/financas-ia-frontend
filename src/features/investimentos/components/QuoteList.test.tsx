import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import QuoteList from "@/features/investimentos/components/QuoteList";
import type { PortfolioQuotes } from "@/features/investimentos/services/portfolio.service";

const data: PortfolioQuotes = {
    quotes: [
        {
            code: "HGLG11", name: "CSHG Logística", quantity: 2, price: null, marketValue: null,
            quotedAt: null, source: null,
        },
    ],
    incomplete: false,
};

const render = (value: PortfolioQuotes, isLoading = false) =>
    renderToStaticMarkup(<QuoteList data={value} isLoading={isLoading} onRefresh={() => {}} />);

describe("QuoteList", () => {
    it("não aparece sem ativos", () => {
        expect(render({ quotes: [], incomplete: true })).toBe("");
    });

    it("mostra o ativo sem cotação e explica o valor estimado", () => {
        const html = render(data);
        expect(html).toContain("HGLG11");
        expect(html).toContain("Cotação ainda não disponível");
        expect(html).toContain("não são somados");
        expect(html).not.toContain("Atualizar cotações");
    });

    it("oferece atualizar quando está incompleta", () => {
        const html = render({ ...data, incomplete: true });
        expect(html).toContain("podem estar desatualizados");
        expect(html).toContain("Atualizar cotações");
    });

    it("bloqueia o botão durante a consulta", () => {
        const html = render({ ...data, incomplete: true }, true);
        expect(html).toContain("disabled");
        expect(html).toContain("Atualizando...");
    });
});
