import { afterEach, describe, expect, it, vi } from "vitest";
import type { InternalAxiosRequestConfig } from "axios";
import { api } from "@/services/api";
import { authService } from "@/services/auth.service";

const originalAdapter = api.defaults.adapter;

function respondWith(data: unknown) {
    const requests: InternalAxiosRequestConfig[] = [];
    api.defaults.adapter = async (config) => {
        requests.push(config);
        return { data, status: 200, statusText: "OK", headers: {}, config };
    };
    return requests;
}

function storeToken(token: string) {
    vi.stubGlobal("localStorage", { getItem: () => token });
}

afterEach(() => {
    api.defaults.adapter = originalAdapter;
    vi.unstubAllGlobals();
});

describe("login", () => {
    const credentials = { email: "a@b.com", password: "Senha123" };

    it("devolve a sessão quando não há 2FA", async () => {
        storeToken("");
        respondWith({ acessToken: "a", refreshToken: "r" });
        await expect(authService.login(credentials)).resolves.toEqual({
            kind: "session", accessToken: "a", refreshToken: "r",
        });
    });

    it("pede o segundo fator quando a resposta traz o token de pré-autenticação", async () => {
        storeToken("");
        respondWith({ code: "pre" });
        await expect(authService.login(credentials)).resolves.toEqual({ kind: "twoFactor", preAuthToken: "pre" });
    });

    it("envia o token de pré-autenticação mesmo havendo um token antigo salvo", async () => {
        storeToken("antigo");
        const requests = respondWith({ acessToken: "a", refreshToken: "r" });
        await authService.verifyTwoFactor("123456", "pre");
        expect(requests[0].headers.Authorization).toBe("Bearer pre");
    });
});

describe("redefinição de senha", () => {
    it("envia e-mail, código e senha no corpo, sem nada na URL", async () => {
        storeToken("");
        const requests = respondWith("");
        await authService.resetPassword({ email: "a@b.com", code: "012345", newPassword: "Senha123" });
        expect(requests[0].url).toBe("/auth/reset-password");
        expect(JSON.parse(requests[0].data)).toEqual({ email: "a@b.com", code: "012345", newPassword: "Senha123" });
    });
});
