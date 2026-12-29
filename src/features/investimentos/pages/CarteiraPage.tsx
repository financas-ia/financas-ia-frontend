import { useCallback, useState } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyPortfolio from "@/features/investimentos/components/EmptyPortfolio";
import LoadError from "@/features/investimentos/components/LoadError";
import PositionItem from "@/features/investimentos/components/PositionItem";
import QuotesSection from "@/features/investimentos/components/QuotesSection";
import SummaryCard from "@/features/investimentos/components/SummaryCard";
import { useRemote } from "@/features/investimentos/hooks/useRemote";
import { portfolioService } from "@/features/investimentos/services/portfolio.service";

function Loading({ text }: { text: string }) {
    return (
        <Card>
            <p role="status" className="text-sm text-(--color-muted)">
                {text}
            </p>
        </Card>
    );
}

export default function CarteiraPage() {
    const [page, setPage] = useState(0);
    const summary = useRemote(portfolioService.summary);
    const positions = useRemote(useCallback(() => portfolioService.positions(page), [page]));

    const isEmpty = summary.data?.byType.length === 0 && positions.data?.totalElements === 0;
    if (isEmpty && !summary.failed && !positions.failed) return <EmptyPortfolio />;

    const renderSummary = () => {
        if (summary.failed) return <LoadError message="Não foi possível carregar o resumo." onRetry={summary.retry} />;
        if (!summary.data) return <Loading text="Carregando resumo..." />;
        return summary.data.byType.length > 0 && <SummaryCard summary={summary.data} />;
    };

    const renderPositions = () => {
        if (positions.failed) return <LoadError message="Não foi possível carregar as posições." onRetry={positions.retry} />;
        const data = positions.data;
        if (!data) return <Loading text="Carregando posições..." />;
        if (data.totalElements === 0) return <EmptyPortfolio />;

        return (
            <section aria-labelledby="posicoes" aria-busy={positions.isLoading} className="flex flex-col gap-3">
                <h2 id="posicoes" className="text-lg font-medium text-(--color-dark)">
                    Posições ({data.totalElements})
                </h2>
                <ul className="flex flex-col gap-3">
                    {data.content.map((position) => (
                        <PositionItem key={position.id} position={position} />
                    ))}
                </ul>
                {data.totalPages > 1 && (
                    <nav aria-label="Paginação das posições" className="flex items-center justify-center gap-3">
                        <Button type="button" variant="secondary" disabled={positions.isLoading || page === 0} onClick={() => setPage(page - 1)}>
                            Anterior
                        </Button>
                        <span aria-live="polite" className="text-sm text-(--color-muted)">
                            {data.number + 1} de {data.totalPages}
                        </span>
                        <Button type="button" variant="secondary" disabled={positions.isLoading || page >= data.totalPages - 1} onClick={() => setPage(page + 1)}>
                            Próxima
                        </Button>
                    </nav>
                )}
            </section>
        );
    };

    return (
        <div className="flex flex-col gap-4 pb-1">
            {renderSummary()}
            {renderPositions()}
            <QuotesSection />
        </div>
    );
}
