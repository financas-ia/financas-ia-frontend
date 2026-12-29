import axios from "axios";
import { api } from "@/services/api";

export interface ReportCategory {
    categoryId: string;
    categoryName: string;
    total: number;
    percentage: number;
}

export interface MonthlyReport {
    /** `yyyy-MM`. */
    month: string;
    /** `PARTIAL` é o mês atual, ainda em andamento. */
    status: "PARTIAL" | "CLOSED";
    hasData: boolean;
    totalExpenses: number;
    totalIncome: number;
    balance: number;
    /** `null` quando não há orçamento definido para o mês. */
    monthBudget: number | null;
    /** Zero ou negativo: a soma das categorias mais este valor dá o total de gastos. */
    refundAdjustment: number;
    /** Já está em `totalExpenses`. */
    transfersTotal: number;
    /** Já está em `totalExpenses`. */
    investmentsTotal: number;
    /** Da maior para a menor. */
    expenseCategories: ReportCategory[];
    incomeCategories: ReportCategory[];
}

export type ReportTotals = Pick<MonthlyReport, "totalExpenses" | "totalIncome" | "balance" | "monthBudget">;

/** Linha do histórico. */
export interface ClosingSummary extends ReportTotals {
    month: string;
    generatedAt: string;
    /** `null` quando o fechamento nunca foi revisado. */
    revisedAt: string | null;
}

/** Fechamento salvo de um mês encerrado. */
export type Closing = Omit<MonthlyReport, "status" | "hasData"> &
    ClosingSummary & {
        /** O cálculo atual do mês difere do salvo. */
        outdated: boolean;
        /** Só vem preenchido com `outdated`. */
        currentTotals: ReportTotals | null;
    };

export interface ClosingPage {
    content: ClosingSummary[];
    totalPages: number;
}

export interface ReportFile {
    content: Blob;
    filename: string;
}

const EXPORT_ERROR = "Não foi possível baixar a planilha. Tente novamente.";

function filenameFrom(disposition: unknown): string | null {
    if (typeof disposition !== "string") return null;
    return /filename="?([^";]+)"?/i.exec(disposition)?.[1] ?? null;
}

/**
 * Mensagem de erro da planilha. Como o pedido é feito com `responseType: "blob"`,
 * o corpo do erro também chega como `Blob`. Só o 400 traz um texto para mostrar.
 */
export async function getExportErrorMessage(error: unknown): Promise<string> {
    if (!axios.isAxiosError(error) || error.response?.status !== 400) return EXPORT_ERROR;
    const body: unknown = error.response.data;
    if (!(body instanceof Blob)) return EXPORT_ERROR;
    try {
        const { message } = JSON.parse(await body.text()) as { message?: unknown };
        return typeof message === "string" && message ? message : EXPORT_ERROR;
    } catch {
        return EXPORT_ERROR;
    }
}

/** 409 é mês sem lançamentos; o 400 traz o texto do servidor. */
export function getClosingErrorMessage(error: unknown): string {
    const fallback = "Não foi possível gerar o fechamento. Tente novamente.";
    if (!axios.isAxiosError<{ message?: unknown }>(error)) return fallback;
    if (error.response?.status === 409) return "Não há lançamentos neste mês.";
    const message = error.response?.status === 400 ? error.response.data?.message : null;
    return typeof message === "string" && message ? message : fallback;
}

export const reportService = {
    get: async (month: string): Promise<MonthlyReport> => {
        const response = await api.get<MonthlyReport>("/reports/expenses", { params: { month } });
        return response.data;
    },

    closings: async (page: number): Promise<ClosingPage> => {
        const response = await api.get<ClosingPage>("/reports/expenses/closings", { params: { page, size: 12 } });
        return response.data;
    },

    /** `null` quando o mês ainda não tem fechamento (404). */
    closing: async (month: string): Promise<Closing | null> => {
        try {
            return (await api.get<Closing>(`/reports/expenses/${encodeURIComponent(month)}/closing`)).data;
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 404) return null;
            throw error;
        }
    },

    /** Gera o fechamento ou substitui o que existe. */
    generateClosing: async (month: string): Promise<Closing> => {
        const response = await api.post<Closing>(`/reports/expenses/${encodeURIComponent(month)}/closing`);
        return response.data;
    },

    /** A rota exige o token, por isso o arquivo vem pelo cliente `api` e não por um link. */
    export: async (month: string): Promise<ReportFile> => {
        const response = await api.get<Blob>("/reports/expenses/export", {
            params: { month },
            responseType: "blob",
        });
        return {
            content: response.data,
            filename:
                filenameFrom(response.headers["content-disposition"]) ?? `gastos-e-ganhos-${month}.csv`,
        };
    },
};
