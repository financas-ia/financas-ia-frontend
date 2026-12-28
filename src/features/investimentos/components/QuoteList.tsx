import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import type { PortfolioQuotes } from "@/features/investimentos/services/portfolio.service";
import { quoteDetails } from "@/features/investimentos/utils/quotes";

interface Props {
    data: PortfolioQuotes;
    isLoading: boolean;
    onRefresh: () => void;
}

/** Última cotação dos ativos da carteira. Sem ativo cotável, a seção não existe. */
export default function QuoteList({ data, isLoading, onRefresh }: Props) {
    if (data.quotes.length === 0) return null;

    return (
        <section aria-labelledby="cotacoes" aria-busy={isLoading} className="flex flex-col gap-3">
            <h2 id="cotacoes" className="text-lg font-medium text-(--color-dark)">
                Cotações
            </h2>
            <p className="text-sm text-(--color-muted)">
                O valor estimado é o preço multiplicado pela quantidade. O saldo das posições é o valor informado pelo
                banco. Os dois podem ser diferentes e não são somados.
            </p>
            {data.incomplete && (
                <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <p role="status" className="text-sm text-(--color-muted)">
                        Alguns preços podem estar desatualizados.
                    </p>
                    <Button type="button" variant="secondary" disabled={isLoading} onClick={onRefresh}>
                        {isLoading ? "Atualizando..." : "Atualizar cotações"}
                    </Button>
                </div>
            )}
            <ul className="flex flex-col gap-3">
                {data.quotes.map((quote) => (
                    <li key={quote.code}>
                        <Card>
                            <h3 className="text-sm font-medium text-(--color-dark)">{quote.code}</h3>
                            <p className="break-words text-xs text-(--color-muted)">{quote.name}</p>
                            <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                                {quoteDetails(quote).map(({ label, value }) => (
                                    <div key={label} className="min-w-0">
                                        <dt className="text-xs text-(--color-muted)">{label}</dt>
                                        <dd className="break-words text-sm text-(--color-dark)">{value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </Card>
                    </li>
                ))}
            </ul>
        </section>
    );
}
