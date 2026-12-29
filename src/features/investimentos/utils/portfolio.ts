import { formatCurrencyBRL, formatDateBR } from "@/features/transacoes/utils/format";
import type { Position } from "@/features/investimentos/services/portfolio.service";

export const NOT_INFORMED = "Não informado";

const TYPE_LABELS: Record<string, string> = {
    FIXED_INCOME: "Renda fixa",
    EQUITY: "Renda variável",
    ETF: "ETF",
    MUTUAL_FUND: "Fundos",
    SECURITY: "Previdência",
    COE: "COE",
};

/** Só os subtipos com nome conhecido; os demais não são exibidos, para não mostrar o código cru. */
const SUBTYPE_LABELS: Record<string, string> = {
    CDB: "CDB",
    LCI: "LCI",
    LCA: "LCA",
    LC: "Letra de câmbio",
    LF: "Letra financeira",
    CRI: "CRI",
    CRA: "CRA",
    TREASURY: "Tesouro Direto",
    DEBENTURES: "Debêntures",
    STOCK: "Ação",
    BDR: "BDR",
    REAL_ESTATE_FUND: "Fundo imobiliário",
    STOCK_FUND: "Fundo de ações",
    MULTIMARKET_FUND: "Fundo multimercado",
    FIXED_INCOME_FUND: "Fundo de renda fixa",
    PGBL: "PGBL",
    VGBL: "VGBL",
};

/** Carteira e Análise agrupam de formas diferentes; o texto aparece nas duas. */
export const GROUPING_NOTE =
    "A Carteira agrupa pelo tipo de produto e a Análise por classe de investimento. Na Análise, fundos de ações e ETFs entram em Ações e ETFs; fundos de renda fixa, em Renda fixa; multimercado, previdência e COE, em Outros.";

export const typeLabel = (type: string): string => TYPE_LABELS[type] ?? "Outros";

export const formatNumber = (value: number): string => value.toLocaleString("pt-BR", { maximumFractionDigits: 8 });

export const formatPercent = (value: number): string =>
    `${value.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%`;

/** O sinal vai no texto: a cor não pode ser o único indicador de ganho ou perda. */
export function formatProfit(value: number | null): string {
    if (value === null) return NOT_INFORMED;
    const amount = formatCurrencyBRL(Math.abs(value));
    if (value > 0) return `+${amount}`;
    return value < 0 ? `-${amount}` : amount;
}

export const formatMoney = (value: number | null): string =>
    value === null ? NOT_INFORMED : formatCurrencyBRL(value);

/** Data e hora do servidor (UTC) no fuso de quem vê. */
export const formatDateTime = (iso: string): string =>
    new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });

function formatRate(rate: number, rateType: string | null): string {
    if (!rateType) return formatPercent(rate);
    return `${formatPercent(rate)} ${rateType === "CDI" ? "do CDI" : rateType}`;
}

export interface Detail {
    label: string;
    value: string;
}

/** Linhas do detalhe da posição. Campo sem valor não gera linha, exceto aplicado e rendimento. */
export function positionDetails(p: Position): Detail[] {
    const rows: [string, string | null][] = [
        ["Valor aplicado", formatMoney(p.amountOriginal)],
        ["Rendimento", formatProfit(p.amountProfit)],
        ["Tipo", [typeLabel(p.type), p.subtype ? SUBTYPE_LABELS[p.subtype] : null].filter(Boolean).join(" · ")],
        ["Código", p.code],
        ["Emissor", p.issuer],
        ["Quantidade", p.quantity === null ? null : formatNumber(p.quantity)],
        ["Valor unitário", p.unitValue === null ? null : formatCurrencyBRL(p.unitValue)],
        ["Taxa contratada", p.rate === null ? null : formatRate(p.rate, p.rateType)],
        ["Taxa fixa ao ano", p.fixedAnnualRate === null ? null : formatPercent(p.fixedAnnualRate)],
        ["Vencimento", p.dueDate ? formatDateBR(p.dueDate) : null],
        ["Posição em", p.referenceDate ? formatDateBR(p.referenceDate) : null],
        ["Atualizado em", p.updatedAt ? formatDateTime(p.updatedAt) : null],
    ];
    return rows.flatMap(([label, value]) => (value ? [{ label, value }] : []));
}
