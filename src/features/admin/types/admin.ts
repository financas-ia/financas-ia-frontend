/** Papel do usuário, conforme claims decodificadas do JWT (ver `src/lib/auth.ts`). */
export type UserRole = "ADMIN" | "USER";

/**
 * Espelha `UserResponseDTO` do backend (`GET /users`).
 * O contrato real não possui campo de status ativo/bloqueado — ver `AdminUser`.
 */
export interface UserResponseDTO {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    CPF: string;
    phoneNumber: string;
    dateofBirth: string;
}

/**
 * Usuário exibido na tela de moderação. Estende o DTO real com `active`,
 * que hoje é um campo mockado na camada de serviço (ver admin.service.ts),
 * pois o backend ainda não expõe bloqueio/ativação de usuário.
 */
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
 * Estatísticas agregadas do painel admin. Apenas `totalUsers` é real (vem de
 * `totalElements` da paginação de `GET /users`); os demais campos são mock
 * porque o backend ainda não expõe um endpoint de estatísticas agregadas.
 */
export interface AdminStats {
    totalUsers: number;
    activeUsersLast30Days: number;
    movedVolume: number;
}
