import { AxiosError, type AxiosResponse } from "axios";
import { describe, expect, it } from "vitest";
import {
    describeConnection,
    getDisconnectErrorMessage,
    getReconnectErrorMessage,
    getSyncErrorMessage,
} from "@/features/bancos/utils/connection";

function failure(status: number, headers: Record<string, string> = {}) {
    return new AxiosError("erro", undefined, undefined, undefined, {
        status,
        data: {},
        headers,
    } as unknown as AxiosResponse);
}

describe("conexões bancárias", () => {
    it("só oferece as ações que a situação permite", () => {
        expect(describeConnection({ status: "DISCONNECTED" })).toMatchObject({ canSync: false, canDisconnect: false });
        expect(describeConnection({ status: "DISCONNECT_PENDING" })).toMatchObject({ canSync: false });
        expect(describeConnection({ status: "LOGIN_ERROR" })).toMatchObject({ needsAccess: true, canSync: true });
        expect(describeConnection({ status: null }).label).toBe("Situação desconhecida");
    });

    it("explica as recusas", () => {
        expect(getSyncErrorMessage(failure(429, { "retry-after": "90" }))).toContain("2 minutos");
        expect(getSyncErrorMessage(failure(409))).toContain("desconectada");
        expect(getDisconnectErrorMessage(failure(502))).toContain("Nada foi alterado");
    });
});

describe("getReconnectErrorMessage", () => {
    const httpError = (status: number) => ({ isAxiosError: true, response: { status } });

    it("explica conexão desconectada e conexão inexistente", () => {
        expect(getReconnectErrorMessage(httpError(409))).toContain("Conecte o banco novamente");
        expect(getReconnectErrorMessage(httpError(404))).toContain("não foi encontrada");
        expect(getReconnectErrorMessage(new Error("x"))).toContain("Tente novamente");
    });
});
