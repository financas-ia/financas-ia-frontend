/** Papel do usuário, conforme claims decodificadas do JWT (ver `src/lib/auth.ts`). */
export type UserRole = "ADMIN" | "USER";

/** Status de acesso do usuário (issue #134): ACTIVE permite login, BLOCKED revoga sessões e impede novo login. */
export type UserStatus = "ACTIVE" | "BLOCKED";

/** Espelha `UserResponseDTO` do backend (`GET /users`). */
export interface UserResponseDTO {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    CPF: string;
    phoneNumber: string;
    dateofBirth: string;
    status: UserStatus;
}

/** Usuário exibido na tela de moderação, com `active` derivado do `status` real do backend. */
export interface AdminUser extends UserResponseDTO {
    active: boolean;
}

export interface AdminUsersFilters {
    search?: string;
    page?: number;
    pageSize?: number;
}

export interface AdminUsersListResult {
    data: AdminUser[];
    total: number;
    page: number;
    pageSize: number;
}

/**
 * Estatísticas agregadas do painel admin (`GET /admin/stats`, issue #133).
 * Não inclui volume financeiro movimentado: por decisão do backend, ADMIN
 * não acessa dados financeiros, nem agregados.
 */
export interface AdminStats {
    totalUsers: number;
    activeUsersLast30Days: number;
}
