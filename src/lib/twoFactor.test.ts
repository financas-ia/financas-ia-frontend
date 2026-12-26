import { beforeEach, describe, expect, it, vi } from "vitest";
import { dismissInvite, getTwoFactorStatus, setTwoFactorStatus, shouldInvite } from "@/lib/twoFactor";

beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => store.set(key, value),
    });
});

describe("convite do 2FA", () => {
    it("não convida enquanto o estado é desconhecido", () => {
        expect(getTwoFactorStatus("u1")).toBeNull();
        expect(shouldInvite("u1")).toBe(false);
    });

    it("convida quem entrou sem código, até dispensar", () => {
        setTwoFactorStatus("u1", false);
        expect(shouldInvite("u1")).toBe(true);
        dismissInvite("u1");
        expect(shouldInvite("u1")).toBe(false);
    });

    it("não convida quem já tem 2FA e separa por usuário", () => {
        setTwoFactorStatus("u1", true);
        setTwoFactorStatus("u2", false);
        expect(shouldInvite("u1")).toBe(false);
        expect(shouldInvite("u2")).toBe(true);
    });
});
