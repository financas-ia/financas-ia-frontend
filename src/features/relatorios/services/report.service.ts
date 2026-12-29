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

export const reportService = {
    get: async (month: string): Promise<MonthlyReport> => {
        const response = await api.get<MonthlyReport>("/reports/expenses", { params: { month } });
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
