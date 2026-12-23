/**
 * Máscara de valor monetário no padrão usado por apps bancários BR: o usuário
 * digita só dígitos, e os dois últimos são sempre os centavos (ex. digitar
 * "150" resulta em R$ 1,50). Evita o erro comum de esquecer os centavos ao
 * digitar um valor decimal com separador manual.
 *
 * Retorna uma string decimal com ponto (ex. "1.50"), no mesmo formato que os
 * hooks de formulário já esperam (`Number(valor)`); string vazia quando não
 * há nenhum dígito.
 */
export function maskCurrencyInput(rawValue: string): string {
    const digits = rawValue.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
    if (!digits) return "";
    return (Number(digits) / 100).toFixed(2);
}

/** Formata uma string decimal (ex. "1234.5") como moeda BRL para exibição no campo. */
export function formatCurrencyInputDisplay(value: string): string {
    const parsed = Number(value);
    if (!value.trim() || Number.isNaN(parsed)) return "";
    return parsed.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
