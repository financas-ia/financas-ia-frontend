export interface CadastroPayload {
    name: string;
    email: string;
    password: string;
    cpf: string;
    phoneNumber: string;
    dateOfBirth: string;
}

export interface LoginPayload {
    email: string;
    password: string;
}

/**
 * Resposta real de `POST /auth/login` e `POST /auth/refresh-token`. O
 * backend não devolve dados do usuário aqui — só os dois tokens (o campo
 * JSON do token de acesso é `acessToken`, com esse erro de grafia mesmo,
 * por compatibilidade histórica com o front). O id do usuário vem da claim
 * `uid` do JWT; o restante dos dados vem de `GET /users/{uid}`.
 */
export interface AuthResponse {
    accessToken: string;
    refreshToken: string;
}
/** Resultado do login: sessão pronta ou, com 2FA ativo, o token que só serve para confirmar o código. */
export type LoginResult =
    | ({ kind: "session" } & AuthResponse)
    | { kind: "twoFactor"; preAuthToken: string };
