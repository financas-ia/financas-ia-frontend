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

export interface MarketAssetDetail extends MarketAsset {
    syncedAt: string | null;
    typeDescription: string;
    typeRisks: string;
    owned: boolean;
    source: string;
    disclaimer: string;
}

export interface HistoryPoint {
    date: string;
    close: number;
}

export interface AssetHistory {
    code: string;
    status: "READY" | "PENDING" | "UNAVAILABLE";
    points: HistoryPoint[];
    fetchedAt: string | null;
    source: string;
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
    detail: async (code: string): Promise<MarketAssetDetail> =>
        (await api.get<MarketAssetDetail>(`/investments/market/assets/${encodeURIComponent(code)}`)).data,
    history: async (code: string): Promise<AssetHistory> =>
        (await api.get<AssetHistory>(`/investments/market/assets/${encodeURIComponent(code)}/history`)).data,
};
