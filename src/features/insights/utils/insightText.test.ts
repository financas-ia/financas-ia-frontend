import { AxiosError, type AxiosResponse } from "axios";
import { describe, expect, it } from "vitest";
import { formatMonthYear, getGenerateErrorMessage, toPlainText } from "@/features/insights/utils/insightText";

function failure(status: number, message = "", headers: Record<string, string> = {}) {
    return new AxiosError("erro", undefined, undefined, undefined, {
        status,
        data: { message },
        headers,
    } as unknown as AxiosResponse);
}

describe("textos dos insights", () => {
    it("escreve o mês por extenso e limpa a marcação", () => {
        expect(formatMonthYear("11/2026")).toBe("novembro de 2026");
        expect(toPlainText("## Resumo\n**Atenção**\n- mercado")).toBe("Resumo\nAtenção\n• mercado");
    });

    it("explica cada recusa da geração", () => {
        expect(getGenerateErrorMessage(failure(409, "Sem dados suficientes para gerar o insight do mês"))).toContain(
            "lançamentos suficientes",
        );
        expect(getGenerateErrorMessage(failure(409, "O insight de 11/2026 já existe"))).toContain("já tem");
        expect(getGenerateErrorMessage(failure(429, "", { "retry-after": "86400" }), new Date(2026, 11, 26))).toContain(
            "27/12/2026",
        );
        expect(getGenerateErrorMessage(failure(503))).toContain("indisponível");
    });
});
