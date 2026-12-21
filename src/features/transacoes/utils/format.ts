export function formatCurrencyBRL(value: number): string {
    return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/**
 * Formata para `dd/MM/yyyy` tanto uma data simples (`yyyy-MM-dd`, usada nos
 * campos de filtro) quanto um `OffsetDateTime` ISO completo (retornado pelo
 * backend no campo `date` do lançamento, ex. `2026-12-05T12:00:00-03:00`).
 */
export function formatDateBR(isoDate: string): string {
    const [datePart] = isoDate.split("T");
    const [year, month, day] = (datePart ?? "").split("-");
    if (!year || !month || !day) return isoDate;
    return `${day}/${month}/${year}`;
}

/** Extrai a data (`yyyy-MM-dd`) de um `OffsetDateTime` ISO, para preencher `<input type="date">`. */
export function toDateInputValue(isoDateTime: string): string {
    return isoDateTime.split("T")[0] ?? "";
}

/**
 * Converte uma data de `<input type="date">` (`yyyy-MM-dd`) para o
 * `OffsetDateTime` ISO esperado pelo backend.
 *
 * Decisão técnica: usamos meio-dia (`12:00:00`) no fuso local do navegador
 * em vez de meia-noite, para evitar que o ajuste de fuso horário ao
 * serializar/desserializar a data "empurre" o dia para o anterior ou
 * seguinte perto da virada — meio-dia dá folga suficiente para qualquer
 * fuso realista e a hora exata não é relevante para o usuário aqui, já que
 * a UI só trabalha com data de competência (dia), não horário.
 */
export function toOffsetDateTime(dateInputValue: string): string {
    const [year, month, day] = dateInputValue.split("-").map(Number);
    const local = new Date(year, (month ?? 1) - 1, day, 12, 0, 0);

    const offsetMinutesTotal = -local.getTimezoneOffset();
    const sign = offsetMinutesTotal >= 0 ? "+" : "-";
    const absOffset = Math.abs(offsetMinutesTotal);
    const offsetHours = String(Math.floor(absOffset / 60)).padStart(2, "0");
    const offsetMinutes = String(absOffset % 60).padStart(2, "0");

    const pad = (value: number) => String(value).padStart(2, "0");
    const isoLocal = `${local.getFullYear()}-${pad(local.getMonth() + 1)}-${pad(local.getDate())}T${pad(local.getHours())}:${pad(local.getMinutes())}:${pad(local.getSeconds())}`;

    return `${isoLocal}${sign}${offsetHours}:${offsetMinutes}`;
}

/** Último dia do mês corrente, no formato `yyyy-MM-dd` (usado como `max` do campo de data). */
export function getCurrentMonthEnd(): string {
    const now = new Date();
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const year = lastDay.getFullYear();
    const month = String(lastDay.getMonth() + 1).padStart(2, "0");
    const day = String(lastDay.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}
