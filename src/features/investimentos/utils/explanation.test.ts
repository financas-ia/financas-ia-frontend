import { AxiosError, type AxiosResponse } from "axios";
import { describe, expect, it } from "vitest";
import type { Analysis } from "@/features/investimentos/services/analysis.service";
import { getExplanationError, matchExplanations } from "@/features/investimentos/utils/explanation";

function failure(status: number, headers: Record<string, string> = {}) {
    return new AxiosError("erro", undefined, undefined, undefined, {
        status,
        data: {},
        headers,
    } as unknown as AxiosResponse);
}

function analysis(facts: Record<string, string>) {
    return {
        observations: Object.entries(facts).map(([code, fact]) => ({ code, fact })),
    } as unknown as Analysis;
}

describe("getExplanationError", () => {
    it("diz a espera do limite diário em minutos ou horas", () => {
        const wait = (seconds: string) => getExplanationError(failure(429, { "retry-after": seconds })).message;
        expect(wait("90")).toContain("em 2 min");
        expect(wait("3600")).toContain("em cerca de 1 hora");
        expect(wait("72000")).toContain("em cerca de 20 horas");
        expect(getExplanationError(failure(429)).message).toContain("mais tarde");
    });

    it("separa carteira vazia, limite e indisponibilidade", () => {
        expect(getExplanationError(failure(409)).kind).toBe("empty");
        expect(getExplanationError(failure(429)).kind).toBe("limit");
        expect(getExplanationError(failure(503)).kind).toBe("unavailable");
        expect(getExplanationError(new Error("rede")).kind).toBe("unavailable");
    });
});

describe("matchExplanations", () => {
    const explained = {
        analysis: analysis({ CLASSES: "a", LARGEST_ISSUER: "b" }),
        explanations: [{ code: "LARGEST_ISSUER", text: "texto" }],
    };

    it("liga pelo code, mesmo com resposta parcial e ordem diferente", () => {
        const matched = matchExplanations(analysis({ LARGEST_ISSUER: "b", CLASSES: "a" }), explained);
        expect([...matched]).toEqual([["LARGEST_ISSUER", "texto"]]);
    });

    it("descarta o texto quando o fato mudou ou a observação sumiu", () => {
        expect(matchExplanations(analysis({ LARGEST_ISSUER: "outro" }), explained).size).toBe(0);
        expect(matchExplanations(analysis({ CLASSES: "a" }), explained).size).toBe(0);
    });
});
