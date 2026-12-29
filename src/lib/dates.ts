/** Datas de calendário como texto `yyyy-MM-dd`, sem fuso: o dia escolhido é o dia enviado. */
const toUtc = (iso: string) => {
    const [year, month, day] = iso.split("-").map(Number);
    return new Date(Date.UTC(year, month - 1, day));
};

export function addDays(iso: string, amount: number): string {
    const date = toUtc(iso);
    date.setUTCDate(date.getUTCDate() + amount);
    return date.toISOString().slice(0, 10);
}

export function todayIso(now = new Date()): string {
    const month = String(now.getMonth() + 1).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${String(now.getDate()).padStart(2, "0")}`;
}

/** `2026-12-05` vira `05/12/2026`. */
export function isoToBr(iso: string): string {
    return iso ? iso.split("-").reverse().join("/") : "";
}

export function maskDate(text: string): string {
    const digits = text.replace(/\D/g, "").slice(0, 8);
    return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join("/");
}

/** `null` para data incompleta ou inexistente, como 31/02. */
export function brToIso(text: string): string | null {
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
    if (!match) return null;
    const iso = `${match[3]}-${match[2]}-${match[1]}`;
    const date = toUtc(iso);
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso) && match[3] >= "1000" ? iso : null;
}

/** Os dias do mês (`yyyy-MM`), com `null` antes do dia 1 para alinhar a grade de domingo a sábado. */
export function monthGrid(month: string): (string | null)[] {
    const first = toUtc(`${month}-01`);
    const days = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
    return [
        ...Array<null>(first.getUTCDay()).fill(null),
        ...Array.from({ length: days }, (_, index) => `${month}-${String(index + 1).padStart(2, "0")}`),
    ];
}
