import Card from "@/components/ui/Card";
import EmptyPortfolio from "@/features/investimentos/components/EmptyPortfolio";
import LoadError from "@/features/investimentos/components/LoadError";
import SliceBars from "@/features/investimentos/components/SliceBars";
import { useRemote } from "@/features/investimentos/hooks/useRemote";
import { analysisService, type Analysis } from "@/features/investimentos/services/analysis.service";
import { formatDateTime, formatNumber } from "@/features/investimentos/utils/portfolio";
import { formatCurrencyBRL, formatDateBR } from "@/features/transacoes/utils/format";

const SECTIONS = [
    { key: "classes", title: "Divisão por classe" },
    { key: "topIssuers", title: "Maiores emissores" },
    { key: "topPositions", title: "Maiores posições" },
    { key: "maturities", title: "Vencimentos" },
    { key: "yields", title: "Tipo de rendimento da renda fixa" },
] as const;

/** Os textos vêm do servidor e são exibidos como chegam. */
function AnalysisView({ analysis }: { analysis: Analysis }) {
    return (
        <div className="flex flex-col gap-4 pb-1">
            <Card className="flex flex-col gap-1">
                <h2 className="text-sm text-(--color-muted)">Total analisado</h2>
                <p className="text-3xl font-medium text-(--color-dark)">{formatCurrencyBRL(analysis.total)}</p>
                {analysis.updatedAt && (
                    <p className="text-xs text-(--color-muted)">Atualizado em {formatDateTime(analysis.updatedAt)}</p>
                )}
                <p className="mt-2 text-xs text-(--color-muted)">{analysis.disclaimer}</p>
            </Card>

            {analysis.observations.length > 0 && (
                <section aria-labelledby="observacoes" className="flex flex-col gap-3">
                    <h2 id="observacoes" className="text-lg font-medium text-(--color-dark)">
                        Observações
                    </h2>
                    {analysis.observations.map((item) => (
                        <Card key={item.code} className="flex flex-col gap-2">
                            <h3 className="text-base font-medium text-(--color-dark)">{item.title}</h3>
                            <p className="text-sm text-(--color-dark)">{item.fact}</p>
                            <p className="text-sm text-(--color-muted)">{item.meaning}</p>
                            <p className="text-sm font-medium text-(--color-dark)">{item.question}</p>
                        </Card>
                    ))}
                </section>
            )}

            {SECTIONS.map(
                ({ key, title }) =>
                    analysis[key].length > 0 && (
                        <Card key={key} className="flex flex-col gap-3">
                            <h2 className="text-lg font-medium text-(--color-dark)">{title}</h2>
                            {key !== "classes" && key !== "maturities" && (
                                <p className="text-xs text-(--color-muted)">
                                    Percentuais sobre a carteira toda; os itens podem não somar 100%.
                                </p>
                            )}
                            <SliceBars label={title} items={analysis[key]} />
                        </Card>
                    ),
            )}

            {analysis.indicators.length > 0 && (
                <Card className="flex flex-col gap-3">
                    <h2 className="text-lg font-medium text-(--color-dark)">Indicadores</h2>
                    <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {analysis.indicators.map((item) => (
                            <div key={item.code}>
                                <dt className="text-xs text-(--color-muted)">{item.label}</dt>
                                <dd className="text-sm font-medium text-(--color-dark)">{formatNumber(item.value)}</dd>
                                <dd className="text-xs text-(--color-muted)">
                                    {formatDateBR(item.referenceDate)} · {item.source}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </Card>
            )}
        </div>
    );
}

export default function AnalisePage() {
    const analysis = useRemote(analysisService.get);

    if (analysis.failed) return <LoadError message="Não foi possível carregar a análise." onRetry={analysis.retry} />;
    if (!analysis.data) {
        return (
            <Card>
                <p role="status" className="text-sm text-(--color-muted)">
                    Carregando análise...
                </p>
            </Card>
        );
    }
    return analysis.data.total > 0 ? <AnalysisView analysis={analysis.data} /> : <EmptyPortfolio />;
}
