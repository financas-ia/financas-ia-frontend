import { useCallback, useEffect, useState } from "react";
import { profileService } from "@/features/perfil/services/profile.service";
import { getCurrentUser, updateStoredUser } from "@/lib/auth";
import type { ProfileUser } from "@/features/perfil/types/profile";

/** Carrega os dados completos do usuário autenticado para a tela de perfil. */
export function useProfile() {
    const [profile, setProfile] = useState<ProfileUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchProfile = useCallback(async () => {
        const userId = getCurrentUser()?.id;
        if (!userId) return;

        setIsLoading(true);
        setError(null);
        try {
            const result = await profileService.get(userId);
            setProfile(result);
            // Mantém o nome/e-mail da sessão local em sincronia com o backend
            // (ex. após uma edição feita em outra aba/dispositivo).
            updateStoredUser({ id: result.id, name: result.name, email: result.email });
        } catch {
            setError("Não foi possível carregar os dados do perfil.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void fetchProfile();
    }, [fetchProfile]);

    /** Aplica localmente o resultado já devolvido por um PATCH bem-sucedido, sem um GET redundante (e sem o flash de loading que um refetch causaria). */
    const applyUpdate = useCallback((updated: ProfileUser) => {
        setProfile(updated);
        updateStoredUser({ id: updated.id, name: updated.name, email: updated.email });
    }, []);

    return { profile, isLoading, error, refetch: fetchProfile, applyUpdate };
}
