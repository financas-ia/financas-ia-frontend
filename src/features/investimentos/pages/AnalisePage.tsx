import { GROUPING_NOTE } from "@/features/investimentos/utils/portfolio";
import { useState, useSyncExternalStore } from "react";
import { Link } from "react-router-dom";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyPortfolio from "@/features/investimentos/components/EmptyPortfolio";
import LoadError from "@/features/investimentos/components/LoadError";
import SliceBars from "@/features/investimentos/components/SliceBars";
import { useRemote } from "@/features/investimentos/hooks/useRemote";
import { analysisService, type Analysis } from "@/features/investimentos/services/analysis.service";
import { explanationStore, type ExplanationState } from "@/features/investimentos/services/explanation.store";
import { matchExplanations } from "@/features/investimentos/utils/explanation";
import { formatDateTime, formatNumber } from "@/features/investimentos/utils/portfolio";
import { formatCurrencyBRL, formatDateBR } from "@/features/transacoes/utils/format";
import { getCurrentUser } from "@/lib/auth";

const SECTIONS = [
    { key: "classes", title: "Divisão por classe" },
    { key: "topIssuers", title: "Maiores emissores" },
    { key: "topPositions", title: "Maiores posições" },
    { key: "maturities", title: "Vencimentos" },
    { key: "yields", title: "Tipo de rendimento da renda fixa" },
] as const;

interface ExplanationControlProps {
    state: ExplanationState;
    /** Falso quando tudo o que foi recebido ainda vale para o que está na tela. */
    canRequest: boolean;
    onRequest: () => void;
}

function ExplanationControl({ state, canRequest, onRequest }: ExplanationControlProps) {
    const { isLoading, error } = state;
    if (!canRequest && !error) return null;

    return (
        <Card className="flex flex-col items-start gap-3">
            {error && (
                <p role="alert" className="text-sm text-(--color-dark)">
                    {error.message}
                </p>
            )}
            {error?.kind === "empty" ? (
                <Link
                    to="/bancos"
                    className="rounded-(--radius-md) py-2 text-sm font-medium text-(--color-primary) underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary)"
                >
                    Conectar um banco
                </Link>
            ) : (
                <>
                    {!error && (
                        <p className="text-sm text-(--color-muted)">
                            Peça uma explicação em linguagem simples das observações, gerada por IA. Há um limite
                            diário de pedidos.
                        </p>
                    )}
                    <Button type="button" onClick={onRequest} disabled={isLoading}>
                        {error?.kind === "unavailable" ? "Tentar novamente" : "Analisar minha carteira"}
                    </Button>
                </>
            )}
            <p role="status" className="text-sm text-(--color-muted) empty:hidden">
                {isLoading ? "Gerando a explicação. Pode levar até um minuto..." : ""}
            </p>
        </Card>
    );
}

interface AnalysisViewProps {
    analysis: Analysis;
    /** Texto da IA por `code` da observação. */
    explanations: Map<string, string>;
    explanationControl: React.ReactNode;
}

/** Os textos vêm do servidor e são exibidos como chegam. */
function AnalysisView({ analysis, explanations, explanationControl }: AnalysisViewProps) {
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
                    {explanationControl}
                    {analysis.observations.map((item) => (
                        <Card key={item.code} className="flex flex-col gap-2">
                            <h3 className="text-base font-medium text-(--color-dark)">{item.title}</h3>
                            <p className="text-sm text-(--color-dark)">{item.fact}</p>
                            <p className="text-sm text-(--color-muted)">{item.meaning}</p>
                            <p className="text-sm font-medium text-(--color-dark)">{item.question}</p>
                            {explanations.has(item.code) && (
                                <div className="flex flex-col gap-1 border-l-2 border-(--color-primary) pl-3">
                                    <p className="text-xs font-medium text-(--color-muted)">
                                        Explicação gerada por IA
                                    </p>
                                    <p className="text-sm whitespace-pre-line text-(--color-dark)">
                                        {explanations.get(item.code)}
                                    </p>
                                </div>
                            )}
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
                            {key === "classes" && <p className="text-xs text-(--color-muted)">{GROUPING_NOTE}</p>}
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
    const [userId] = useState(() => getCurrentUser()?.id ?? "");
    const explanation = useSyncExternalStore(explanationStore.subscribe, () => explanationStore.get(userId));
    const [resultOnOpen] = useState(() => explanation.result);

    // Uma resposta recebida com a tela aberta é mais nova que a análise buscada ao abrir;
    // a que já estava guardada, não.
    const { result } = explanation;
    const data = result && result !== resultOnOpen ? result.analysis : analysis.data;

    if (!data) {
        if (analysis.failed) {
            return <LoadError message="Não foi possível carregar a análise." onRetry={analysis.retry} />;
        }
        return (
            <Card>
                <p role="status" className="text-sm text-(--color-muted)">
                    Carregando análise...
                </p>
            </Card>
        );
    }
    if (!(data.total > 0)) return <EmptyPortfolio />;

    const explanations = result ? matchExplanations(data, result) : new Map<string, string>();
    const isOutdated = !result || explanations.size < result.explanations.length;

    return (
        <AnalysisView
            analysis={data}
            explanations={explanations}
            explanationControl={
                <ExplanationControl
                    state={explanation}
                    canRequest={isOutdated}
                    onRequest={() => void explanationStore.request(userId)}
                />
            }
        />
    );
}
