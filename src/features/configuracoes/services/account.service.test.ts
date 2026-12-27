import { describe, expect, it, vi } from "vitest";
import { accountSettingsService } from "@/features/configuracoes/services/account.service";
import { api } from "@/services/api";

vi.mock("@/services/api", () => ({ api: { post: vi.fn(), delete: vi.fn() } }));

describe("accountSettingsService", () => {
    it("usa as rotas do backend e envia a senha no corpo da exclusão", async () => {
        await accountSettingsService.logoutAll();
        await accountSettingsService.deleteAccount("SenhaTeste1");

        expect(api.post).toHaveBeenCalledWith("/auth/logout-all");
        expect(api.delete).toHaveBeenCalledWith("/users/me", { data: { currentPassword: "SenhaTeste1" } });
    });
});
