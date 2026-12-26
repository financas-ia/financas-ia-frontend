import { api } from "@/services/api";

export const twoFactorService = {
    /** Passo 1: confere a senha atual e envia o código por e-mail. */
    requestEnable: async (currentPassword: string): Promise<void> => {
        await api.post("/auth/2fa/enable/request", { currentPassword });
    },

    /** Passo 2: confirma o código e liga o 2FA. */
    confirmEnable: async (code: string): Promise<void> => {
        await api.post("/auth/2fa/enable/confirm", { code });
    },

    disable: async (currentPassword: string): Promise<void> => {
        await api.post("/auth/2fa/disable", { currentPassword });
    },
};
