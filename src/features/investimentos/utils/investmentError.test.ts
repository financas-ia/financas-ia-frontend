import { AxiosError, type AxiosResponse } from "axios";
import { describe, expect, it } from "vitest";
import { getInvestmentErrorMessage } from "@/features/investimentos/utils/investmentError";

function failure(status: number, headers: Record<string, string> = {}) {
    return new AxiosError("erro", undefined, undefined, undefined, {
        status,
        data: {},
        headers,
    } as unknown as AxiosResponse);
}

describe("getInvestmentErrorMessage", () => {
    it("explica limite, indisponibilidade e servidor sem a rota", () => {
        expect(getInvestmentErrorMessage(failure(429, { "retry-after": "90" }))).toContain("2 min");
        expect(getInvestmentErrorMessage(failure(429))).toContain("mais tarde");
        expect(getInvestmentErrorMessage(failure(404))).toContain("ainda não está disponível");
        expect(getInvestmentErrorMessage(failure(503))).toContain("indisponível");
    });
});
