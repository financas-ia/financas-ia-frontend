import type { MarketType } from "@/features/investimentos/services/market.service";
import { formatPercent, NOT_INFORMED } from "@/features/investimentos/utils/portfolio";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";

export const MARKET_TYPES: { value: MarketType; label: string }[] = [
    { value: "STOCK", label: "Ações" },
    { value: "REAL_ESTATE_FUND", label: "Fundos imobiliários (FIIs)" },
    { value: "ETF", label: "ETFs" },
    { value: "BDR", label: "BDRs (empresas de fora)" },
];

export const marketTypeLabel = (type: MarketType): string =>
    MARKET_TYPES.find((item) => item.value === type)?.label ?? type;

export const formatMarketPrice = (price: number | null): string =>
    price === null ? "Preço não informado" : formatCurrencyBRL(price);

/** O sinal vai no texto, para não depender de cor. */
export function formatChange(change: number | null): string {
    if (change === null) return NOT_INFORMED;
    const sign = change > 0 ? "+" : change < 0 ? "−" : "";
    return `${sign}${formatPercent(Math.abs(change))}`;
}

/** Lê a busca, o filtro e a página da URL, ignorando valores inválidos. */
export function readMarketParams(params: URLSearchParams) {
    const type = params.get("tipo");
    const page = Number(params.get("pagina"));
    return {
        search: (params.get("busca") ?? "").trim().slice(0, 60),
        type: MARKET_TYPES.find((item) => item.value === type)?.value ?? ("" as const),
        page: Number.isInteger(page) && page > 1 ? Math.min(page, 10_001) - 1 : 0,
    };
}
