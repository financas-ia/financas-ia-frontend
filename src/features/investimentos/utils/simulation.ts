/** Percentuais são somados em centésimos inteiros, para 33,33 + 33,33 + 33,34 fechar em 100. */
export const ASSET_CLASSES = [
    { code: "FIXED_INCOME", label: "Renda fixa" },
    { code: "EQUITIES", label: "Ações e ETFs" },
    { code: "REAL_ESTATE_FUNDS", label: "Fundos imobiliários (FIIs)" },
    { code: "OTHER", label: "Outros" },
] as const;

export type AssetClass = (typeof ASSET_CLASSES)[number]["code"];
export type Percents = Record<AssetClass, string>;

export const FULL = 10_000;

/** Até três dígitos e duas casas, com vírgula ou ponto. */
export const isPercentTyping = (text: string): boolean => /^\d{0,3}([.,]\d{0,2})?$/.test(text);

export const toHundredths = (text: string): number => Math.round(Number(text.replace(",", ".") || "0") * 100) || 0;

const toText = (hundredths: number): string => String(hundredths / 100).replace(".", ",");

export const sumHundredths = (percents: Percents): number =>
    ASSET_CLASSES.reduce((sum, { code }) => sum + toHundredths(percents[code]), 0);

/**
 * Campos iniciais a partir da carteira atual. A sobra do arredondamento vai para a maior
 * classe. Com a carteira vazia, tudo começa em zero.
 */
export function initialPercents(classes: { code: string | null; percent: number }[]): Percents {
    const values = ASSET_CLASSES.map(({ code }) => ({
        code,
        value: Math.round((classes.find((c) => c.code === code)?.percent ?? 0) * 100),
    }));
    const sum = values.reduce((total, v) => total + v.value, 0);
    if (sum > 0) {
        const largest = values.reduce((a, b) => (b.value > a.value ? b : a));
        largest.value += FULL - sum;
    }
    return Object.fromEntries(values.map((v) => [v.code, toText(v.value)])) as Percents;
}

export function sumMessage(sum: number): string {
    if (sum === FULL) return "A soma está em 100%.";
    const rest = `${toText(Math.abs(FULL - sum))}%`;
    return sum < FULL ? `Faltam ${rest} para 100%.` : `Sobram ${rest} acima de 100%.`;
}
