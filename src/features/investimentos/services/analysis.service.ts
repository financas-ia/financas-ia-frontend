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

export interface ExplainedAnalysis {
    analysis: Analysis;
    /** Pode ter menos itens que `analysis.observations`; a ligação é pelo `code`. */
    explanations: { code: string; text: string }[];
}

/** A explicação vem de um serviço externo e pode passar do tempo padrão. */
const EXPLANATION_TIMEOUT_MS = 60_000;

export const analysisService = {
    get: async (): Promise<Analysis> => (await api.get<Analysis>("/investments/analysis")).data,
    /** Cada chamada conta no limite diário: só a pedido da pessoa. */
    explain: async (): Promise<ExplainedAnalysis> =>
        (
            await api.post<ExplainedAnalysis>("/ia/investments/analysis", undefined, {
                timeout: EXPLANATION_TIMEOUT_MS,
            })
        ).data,
};
