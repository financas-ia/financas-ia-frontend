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

/** Remove a máscara antes de enviar: o backend só aceita dígitos, com `+` opcional no início. */
export function normalizePhone(value: string): string {
    const digits = value.replace(/\D/g, "");
    return value.trim().startsWith("+") ? `+${digits}` : digits;
}

/**
 * Senha: 8 a 72 caracteres ASCII imprimíveis, com pelo menos uma letra
 * maiúscula, uma minúscula e um número, sem espaços — mesma regra única
 * exigida pelo backend para cadastro, troca e redefinição de senha
 * (`PasswordRules`, ajustada para também exigir maiúscula).
 */
export function isValidPassword(value: string): boolean {
    return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[\x21-\x7E]{8,72}$/.test(value);
}

/** A mesma regra de `isValidPassword`, separada por critério para mostrar ao usuário. */
export const PASSWORD_CRITERIA = [
    { id: "length", label: "De 8 a 72 caracteres", test: (value: string) => value.length >= 8 && value.length <= 72 },
    { id: "uppercase", label: "Uma letra maiúscula", test: (value: string) => /[A-Z]/.test(value) },
    { id: "lowercase", label: "Uma letra minúscula", test: (value: string) => /[a-z]/.test(value) },
    { id: "number", label: "Um número", test: (value: string) => /\d/.test(value) },
    { id: "characters", label: "Sem espaços nem acentos", test: (value: string) => /^[\x21-\x7E]+$/.test(value) },
];

/** Força de 0 a 4: uma senha recusada não passa de 2; símbolo leva a válida ao máximo. */
export function passwordScore(value: string): number {
    if (isValidPassword(value)) return /[^A-Za-z0-9]/.test(value) ? 4 : 3;
    const met = PASSWORD_CRITERIA.filter((criterion) => criterion.test(value)).length;
    return Math.min(2, Math.max(0, met - 2));
}

/** Texto padrão da regra de senha, para hints/mensagens de erro. */
export const PASSWORD_RULE_HINT = "A senha deve ter de 8 a 72 caracteres, com maiúscula, minúscula e número.";

/** Data de nascimento: precisa ser uma data válida e não pode estar no futuro. */
export function isValidBirthDate(value: string): boolean {
    if (!value) return false;
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return false;
    return date.getTime() <= Date.now();
}

const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const PHOTO_MAX_BYTES = 5 * 1024 * 1024;

/** Motivo para recusar a foto antes do envio, ou `null` quando ela serve. */
export function getPhotoError(file: { type: string; size: number }): string | null {
    if (!PHOTO_TYPES.includes(file.type)) return "Use uma imagem JPEG, PNG ou WebP.";
    if (file.size > PHOTO_MAX_BYTES) return "A imagem deve ter no máximo 5 MB.";
    return null;
}
