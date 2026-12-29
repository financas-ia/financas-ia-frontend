/** Soma meses a um `yyyy-MM`, mudando de ano quando preciso. */
export function addMonths(month: string, amount: number): string {
    const [year, number] = month.split("-").map(Number);
    const date = new Date(Date.UTC(year, number - 1 + amount, 1));
    return date.toISOString().slice(0, 7);
}
