import axios from "axios";

/** `11/2026` → `novembro de 2026`. */
export function formatMonthYear(monthYear: string): string {
    const [month, year] = monthYear.split("/").map(Number);
    if (!month || !year) return monthYear;
    return new Date(year, month - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
}

/** O texto pode vir com marcação Markdown, que a tela não interpreta. */
export function toPlainText(text: string): string {
    return text.replace(/\*\*|__/g, "").replace(/^#{1,6}\s+/gm, "").replace(/^\s*[*-]\s+/gm, "• ");
}

export function getGenerateErrorMessage(error: unknown, now = new Date()): string {
    const response = axios.isAxiosError<{ message?: string }>(error) ? error.response : undefined;
    if (response?.status === 409) {
        return response.data?.message?.startsWith("Sem dados")
            ? "Não há lançamentos suficientes no mês passado para gerar o resumo."
            : "O mês passado já tem um resumo.";
    }
    if (response?.status === 429) {
        const seconds = Number(response.headers?.["retry-after"]);
        if (!Number.isFinite(seconds) || seconds <= 0) return "Limite de gerações atingido. Tente mais tarde.";
        const when = new Date(now.getTime() + seconds * 1000).toLocaleDateString("pt-BR");
        return `Limite de gerações atingido. Tente novamente a partir de ${when}.`;
    }
    if (response?.status === 503) return "O serviço de resumos está indisponível. Tente novamente mais tarde.";
    return "Não foi possível gerar o resumo. Tente novamente.";
}
