/** Formato de e-mail simples (local@domínio.tld), suficiente para validação client-side. */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value: string): boolean {
    return EMAIL_REGEX.test(value.trim());
}

/**
 * Telefone: 10 a 15 dígitos (DDD + número, com ou sem código do país),
 * mesma regra aceita pelo backend (`^\+?[0-9]{10,15}$`).
 */
export function isValidPhone(value: string): boolean {
    const digits = value.replace(/\D/g, "");
    return digits.length >= 10 && digits.length <= 15;
}

/**
 * Senha: 8 a 72 caracteres ASCII imprimíveis, com pelo menos uma letra e um
 * número, sem espaços — mesma regra exigida pelo backend.
 */
export function isValidPassword(value: string): boolean {
    return /^(?=.*[A-Za-z])(?=.*\d)[\x21-\x7E]{8,72}$/.test(value);
}

/** Data de nascimento: precisa ser uma data válida e não pode estar no futuro. */
export function isValidBirthDate(value: string): boolean {
    if (!value) return false;
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return false;
    return date.getTime() <= Date.now();
}
