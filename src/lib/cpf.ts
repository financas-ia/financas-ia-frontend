/** Calcula um dígito verificador de CPF a partir dos dígitos já multiplicados pelos pesos. */
function calculateCheckDigit(digits: number[]): number {
    const weightStart = digits.length + 1;
    const sum = digits.reduce((total, digit, index) => total + digit * (weightStart - index), 0);
    const remainder = sum % 11;
    return remainder < 2 ? 0 : 11 - remainder;
}

/**
 * Valida um CPF pelo algoritmo oficial de dígitos verificadores (módulo 11).
 * Aceita o valor com ou sem máscara; rejeita sequências de dígito único
 * (ex. "000.000.000-00"), que passariam no cálculo mas não são CPFs reais.
 */
export function isValidCpf(value: string): boolean {
    const digits = value.replace(/\D/g, "");
    if (digits.length !== 11) return false;
    if (/^(\d)\1{10}$/.test(digits)) return false;

    const numbers = digits.split("").map(Number);
    const firstCheckDigit = calculateCheckDigit(numbers.slice(0, 9));
    const secondCheckDigit = calculateCheckDigit(numbers.slice(0, 10));

    return numbers[9] === firstCheckDigit && numbers[10] === secondCheckDigit;
}
