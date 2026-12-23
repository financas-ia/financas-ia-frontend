export interface ProfileUser {
    id: string;
    name: string;
    email: string;
    /** CPF já mascarado pelo backend (***.DDD.DDD-**). */
    cpf: string;
    phoneNumber: string;
    /** `yyyy-MM-dd`, pronta para um `<input type="date">`; string vazia quando ausente. */
    dateOfBirth: string;
    role: string;
}

export interface UpdateProfilePayload {
    name: string;
    phoneNumber: string;
    dateOfBirth: string;
}

export interface ChangePasswordPayload {
    currentPassword: string;
    newPassword: string;
    /** Refresh token da sessão atual: mantém esta sessão viva; sem ele, todas as sessões são revogadas. */
    refreshToken?: string;
}

export interface RequestEmailChangePayload {
    currentPassword: string;
    newEmail: string;
}
