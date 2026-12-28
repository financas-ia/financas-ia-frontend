import { api } from "@/services/api";

export type MarketType = "STOCK" | "REAL_ESTATE_FUND" | "ETF" | "BDR";

export interface MarketAsset {
    code: string;
    name: string;
    type: MarketType;
    sector: string | null;
    price: number | null;
    changePercent: number | null;
}

export interface MarketPage {
    content: MarketAsset[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
    /** Última consulta completa à fonte; nulo enquanto a lista não foi carregada. */
    syncedAt: string | null;
    source: string;
    disclaimer: string;
}

export interface MarketQuery {
    search: string;
    type: MarketType | "";
    /** Começa em zero. */
    page: number;
}

export const marketService = {
    assets: async ({ search, type, page }: MarketQuery): Promise<MarketPage> =>
        (
            await api.get<MarketPage>("/investments/market/assets", {
                params: { search: search || undefined, type: type || undefined, page, size: 20 },
            })
        ).data,
};
