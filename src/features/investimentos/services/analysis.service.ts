import { api } from "@/services/api";

export interface Slice {
    /** Nulo em emissor e posição, que só têm nome. */
    code: string | null;
    label: string;
    amount: number;
    percent: number;
}

export interface Analysis {
    total: number;
    updatedAt: string | null;
    classes: Slice[];
    topIssuers: Slice[];
    topPositions: Slice[];
    maturities: Slice[];
    yields: Slice[];
    indicators: { code: string; label: string; value: number; referenceDate: string; source: string }[];
    observations: { code: string; title: string; fact: string; meaning: string; question: string }[];
    disclaimer: string;
}

export const analysisService = {
    get: async (): Promise<Analysis> => (await api.get<Analysis>("/investments/analysis")).data,
};
