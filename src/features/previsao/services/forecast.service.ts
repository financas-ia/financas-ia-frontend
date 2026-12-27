import { api } from "@/services/api";

export interface Forecast {
    /** `yyyy-MM`. */
    month: string;
    /** `null` quando o histórico não permite prever. */
    total: number | null;
    /** Da maior para a menor previsão. */
    categories: { categoryId: string; categoryName: string; amount: number }[];
    insufficientData: boolean;
}

export const forecastService = {
    get: async (month: string): Promise<Forecast> => {
        const response = await api.get<Forecast>("/forecast", { params: { month } });
        return response.data;
    },
};
