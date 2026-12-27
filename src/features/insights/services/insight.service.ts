import { api } from "@/services/api";

export interface Insight {
    id: string;
    /** `MM/yyyy`. */
    monthYear: string;
    insight: string;
    createdAt: string;
}

export interface InsightPage {
    content: Insight[];
    totalPages: number;
}

/** A geração consulta um serviço externo e pode passar do tempo padrão. */
const GENERATE_TIMEOUT_MS = 90_000;

export const insightService = {
    /** Do mais recente para o mais antigo; `page` começa em zero. */
    list: async (page: number): Promise<InsightPage> => {
        const response = await api.get<InsightPage>("/ia/insights", { params: { page, size: 12 } });
        return response.data;
    },

    /** Gera o insight do mês anterior fechado. */
    generate: async (): Promise<void> => {
        await api.post("/ia/insights", undefined, { timeout: GENERATE_TIMEOUT_MS });
    },
};
