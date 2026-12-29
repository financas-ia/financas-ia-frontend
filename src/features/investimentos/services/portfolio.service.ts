import { api } from "@/services/api";

export interface PortfolioSummary {
    total: number;
    /** Sincronização mais recente; nulo com a carteira vazia. */
    updatedAt: string | null;
    byType: { type: string; amount: number; percent: number }[];
}

export interface Position {
    id: string;
    type: string;
    subtype: string | null;
    code: string | null;
    name: string;
    issuer: string | null;
    balance: number;
    /** Nulo é "não informado pela instituição", nunca zero. */
    amountOriginal: number | null;
    amountProfit: number | null;
    quantity: number | null;
    unitValue: number | null;
    rate: number | null;
    rateType: string | null;
    fixedAnnualRate: number | null;
    dueDate: string | null;
    referenceDate: string | null;
    updatedAt: string | null;
}

export interface PositionPage {
    content: Position[];
    totalElements: number;
    totalPages: number;
    number: number;
}

/** Preço, data e fonte nulos: ainda sem cotação. Quantidade e valor nulos: o banco não informou. */
export interface Quote {
    code: string;
    name: string;
    quantity: number | null;
    price: number | null;
    marketValue: number | null;
    /** Data do preço (`yyyy-MM-dd`). */
    quotedAt: string | null;
    source: string | null;
}

export interface PortfolioQuotes {
    quotes: Quote[];
    /** Falta alguma cotação ou ela tem mais de 5 dias. */
    incomplete: boolean;
}

export const portfolioService = {
    summary: async (): Promise<PortfolioSummary> => (await api.get<PortfolioSummary>("/investments/summary")).data,

    /** A ordem é sempre do maior saldo para o menor. */
    positions: async (page: number): Promise<PositionPage> =>
        (await api.get<PositionPage>("/investments", { params: { page, size: 20 } })).data,

    quotes: async (): Promise<PortfolioQuotes> => (await api.get<PortfolioQuotes>("/investments/quotes")).data,
};
