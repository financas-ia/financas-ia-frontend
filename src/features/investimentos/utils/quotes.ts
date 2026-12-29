import type { Quote } from "@/features/investimentos/services/portfolio.service";
import { formatNumber, NOT_INFORMED, type Detail } from "@/features/investimentos/utils/portfolio";
import { formatCurrencyBRL, formatDateBR } from "@/features/transacoes/utils/format";

export const QUOTE_UNAVAILABLE = "Cotação ainda não disponível";

/** Linhas de um ativo cotado. Sem preço não há valor, data nem fonte, e nada vira zero. */
export function quoteDetails(q: Quote): Detail[] {
    const quantity = { label: "Quantidade", value: q.quantity === null ? NOT_INFORMED : formatNumber(q.quantity) };
    if (q.price === null) return [quantity, { label: "Preço", value: QUOTE_UNAVAILABLE }];

    return [
        quantity,
        { label: "Preço", value: formatCurrencyBRL(q.price) },
        { label: "Valor estimado", value: q.marketValue === null ? NOT_INFORMED : formatCurrencyBRL(q.marketValue) },
        { label: "Data da cotação", value: q.quotedAt ? formatDateBR(q.quotedAt) : NOT_INFORMED },
        { label: "Fonte", value: q.source ?? NOT_INFORMED },
    ];
}
