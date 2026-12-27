/** Limites aceitos por `GET /forecast`. */
const EARLIEST_MONTH = "2000-01";
const MAX_MONTHS_AHEAD = 12;

export function toMonthValue(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function monthLimits(today = new Date()): { min: string; max: string } {
    const max = new Date(today.getFullYear(), today.getMonth() + MAX_MONTHS_AHEAD, 1);
    return { min: EARLIEST_MONTH, max: toMonthValue(max) };
}

/** Navegadores sem seletor de mês entregam texto livre, por isso o formato também é conferido. */
export function isAllowedMonth(month: string, today = new Date()): boolean {
    const { min, max } = monthLimits(today);
    return /^\d{4}-(0[1-9]|1[0-2])$/.test(month) && month >= min && month <= max;
}
