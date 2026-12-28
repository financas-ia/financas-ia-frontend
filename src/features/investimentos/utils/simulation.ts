import type { Simulation } from "@/features/investimentos/services/simulation.service";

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

/**
 * Os campos vêm com duas casas, então o servidor devolve centavos de diferença
 * em classes que ninguém mexeu. Com o mesmo total, elas mantêm o valor atual, e
 * a sobra vai para a classe alterada de maior diferença.
 */
export function keepUnchanged(result: Simulation, percents: Percents, initial: Percents): Simulation {
    if (result.simulatedTotal !== result.currentTotal) return result;

    const cents = (value: number) => Math.round(value * 100);
    const isUnchanged = ({ assetClass, currentPercent }: Simulation["classes"][number]) => {
        const typed = toHundredths(percents[assetClass]);
        // A folga de 2 centésimos cobre o ajuste do arredondamento; além disso a carteira mudou.
        return typed === toHundredths(initial[assetClass]) && Math.abs(typed - cents(currentPercent)) <= 2;
    };

    const classes = result.classes.map((item) =>
        isUnchanged(item)
            ? { ...item, simulatedAmount: item.currentAmount, simulatedPercent: item.currentPercent, difference: 0 }
            : item,
    );
    const rest = cents(result.simulatedTotal) - classes.reduce((sum, item) => sum + cents(item.simulatedAmount), 0);
    const changed = classes.filter((_, index) => !isUnchanged(result.classes[index]));
    if (rest !== 0 && changed.length > 0) {
        const target = changed.reduce((a, b) => (Math.abs(b.difference) > Math.abs(a.difference) ? b : a));
        target.simulatedAmount = (cents(target.simulatedAmount) + rest) / 100;
        target.difference = (cents(target.simulatedAmount) - cents(target.currentAmount)) / 100;
    }
    return { ...result, classes };
}

export function sumMessage(sum: number): string {
    if (sum === FULL) return "A soma está em 100%.";
    const rest = `${toText(Math.abs(FULL - sum))}%`;
    return sum < FULL ? `Faltam ${rest} para 100%.` : `Sobram ${rest} acima de 100%.`;
}
