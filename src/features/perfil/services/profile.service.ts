import { api } from "@/services/api";
import type {
    ProfileUser,
    UpdateProfilePayload,
    ChangePasswordPayload,
    RequestEmailChangePayload,
} from "@/features/perfil/types/profile";

/** Forma real de `GET/PATCH /users/{id}` — nomes de campo conforme `UserResponseDTO` no backend. */
interface RawProfileResponse {
    id: string;
    email: string;
    name: string;
    role: string;
    CPF: string;
    phoneNumber: string;
    dateofBirth: string | null;
    status: string;
}

function mapProfile(raw: RawProfileResponse): ProfileUser {
    return {
        id: raw.id,
        name: raw.name,
        email: raw.email,
        cpf: raw.CPF,
        phoneNumber: raw.phoneNumber ?? "",
        dateOfBirth: raw.dateofBirth ?? "",
        role: raw.role,
    };
}

export const profileService = {
    get: async (id: string): Promise<ProfileUser> => {
        const response = await api.get<RawProfileResponse>(`/users/${id}`);
        return mapProfile(response.data);
    },

    /** Atualiza nome, telefone e data de nascimento. Troca de e-mail tem fluxo próprio (`requestEmailChange`/`confirmEmailChange`). */
    update: async (id: string, payload: UpdateProfilePayload): Promise<ProfileUser> => {
        const response = await api.patch<RawProfileResponse>(`/users/${id}`, payload);
        return mapProfile(response.data);
    },

    uploadPhoto: async (id: string, file: File): Promise<void> => {
        const formData = new FormData();
        formData.append("photo", file);
        await api.patch(`/users/${id}/photo`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });
    },

    changePassword: async (payload: ChangePasswordPayload): Promise<void> => {
        await api.post("/auth/change-password", payload);
    },

    /** Envia um código de confirmação para o novo e-mail; a troca só vale após `confirmEmailChange`. */
    requestEmailChange: async (payload: RequestEmailChangePayload): Promise<void> => {
        await api.post("/auth/change-email/request", payload);
    },

    confirmEmailChange: async (code: string): Promise<void> => {
        await api.post("/auth/change-email/confirm", { code });
    },
};
