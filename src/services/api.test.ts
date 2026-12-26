import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/services/api";

const originalApiAdapter = api.defaults.adapter;
const originalAxiosAdapter = axios.defaults.adapter;
let storage: Map<string, string>;

function fail(config: InternalAxiosRequestConfig, status?: number): never {
    const response = status ? { data: {}, status, statusText: "", headers: {}, config } : undefined;
    throw new AxiosError("falha", undefined, config, undefined, response);
}

function ok(config: InternalAxiosRequestConfig, data: unknown) {
    return { data, status: 200, statusText: "OK", headers: {}, config };
}

/** A primeira chamada responde 401; o reenvio passa. */
function expiredOnce() {
    const bodies: unknown[] = [];
    api.defaults.adapter = async (config) => {
        bodies.push(config.data);
        return bodies.length === 1 ? fail(config, 401) : ok(config, {});
    };
    return bodies;
}

beforeEach(() => {
    storage = new Map([
        ["@PredictIA:token", "velho"],
        ["@PredictIA:refreshToken", "r1"],
    ]);
    vi.stubGlobal("localStorage", {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => void storage.set(key, value),
        removeItem: (key: string) => void storage.delete(key),
    });
    vi.stubGlobal("window", { location: { href: "" } });
});

afterEach(() => {
    api.defaults.adapter = originalApiAdapter;
    axios.defaults.adapter = originalAxiosAdapter;
    vi.unstubAllGlobals();
});

describe("renovação da sessão", () => {
    it("reenvia o corpo com o refresh token novo", async () => {
        const bodies = expiredOnce();
        axios.defaults.adapter = async (config) => ok(config, { acessToken: "novo", refreshToken: "r2" });

        await api.post("/auth/change-password", { newPassword: "Senha123", refreshToken: "r1" });

        expect(JSON.parse(bodies[1] as string).refreshToken).toBe("r2");
    });

    it("mantém a sessão quando a renovação falha por rede ou servidor", async () => {
        for (const status of [undefined, 502]) {
            expiredOnce();
            axios.defaults.adapter = async (config) => fail(config, status);

            await expect(api.get("/transactions")).rejects.toThrow();

            expect(storage.get("@PredictIA:refreshToken")).toBe("r1");
        }
    });

    it("encerra a sessão quando o refresh token é recusado", async () => {
        expiredOnce();
        axios.defaults.adapter = async (config) => fail(config, 401);

        await expect(api.get("/transactions")).rejects.toThrow();

        expect(storage.has("@PredictIA:refreshToken")).toBe(false);
    });
});
