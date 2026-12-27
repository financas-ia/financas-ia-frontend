import { api } from "@/services/api";

export const accountSettingsService = {
    /** Revoga os refresh tokens de todos os aparelhos, inclusive este. */
    logoutAll: async (): Promise<void> => {
        await api.post("/auth/logout-all");
    },

    /** Agenda a exclusão da própria conta; o backend exige a senha atual. */
    deleteAccount: async (currentPassword: string): Promise<void> => {
        await api.delete("/users/me", { data: { currentPassword } });
    },
};
