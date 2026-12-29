/** Primeiro mês aceito por `GET /reports/expenses`. */
export const FIRST_REPORT_MONTH = "2000-01";

/** Mês atual (`yyyy-MM`) no fuso de São Paulo, o mesmo que o backend usa. */
export function currentReportMonth(now = new Date()): string {
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Sao_Paulo",
        year: "numeric",
        month: "2-digit",
    }).formatToParts(now);
    const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value;
    return `${value("year")}-${value("month")}`;
}

/** `2026-11` vira `novembro de 2026`. */
export function monthLabel(month: string): string {
    const [year, number] = month.split("-").map(Number);
    return new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" }).format(
        Date.UTC(year, number - 1, 1),
    );
}

/** Navegadores sem seletor de mês entregam texto livre, por isso o formato também é conferido. */
export function isReportMonth(month: string, now = new Date()): boolean {
    return (
        /^\d{4}-(0[1-9]|1[0-2])$/.test(month) &&
        month >= FIRST_REPORT_MONTH &&
        month <= currentReportMonth(now)
    );
}
