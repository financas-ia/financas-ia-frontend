import { useCallback, useEffect, useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { AXIS_PROPS, GRID_PROPS, TOOLTIP_PROPS } from "@/features/dashboard/components/chartStyle";
import { marketService } from "@/features/investimentos/services/market.service";
import { pollHistory, summarize, type HistoryState } from "@/features/investimentos/utils/history";
import { formatCurrencyBRL, formatDateBR } from "@/features/transacoes/utils/format";

/** Preço de fechamento dos últimos 3 meses. Cor neutra e sem projeção. */
export default function PriceHistoryCard({ code }: { code: string }) {
    const [state, setState] = useState<HistoryState>({ phase: "searching" });
    const [attempt, setAttempt] = useState(0);

    useEffect(() => pollHistory(() => marketService.history(code), setState), [code, attempt]);

    const retry = useCallback(() => {
        setState({ phase: "searching" });
        setAttempt((n) => n + 1);
    }, []);

    const renderContent = () => {
        if (state.phase === "searching") {
            return (
                <p role="status" className="text-sm text-(--color-muted)">
                    Buscando histórico…
                </p>
            );
        }
        if (state.phase === "unavailable") {
            return (
                <div className="flex flex-col items-start gap-3">
                    <p role="status" className="text-sm text-(--color-muted)">
                        Histórico indisponível no momento
                    </p>
                    {state.canRetry && (
                        <Button type="button" variant="secondary" onClick={retry}>
                            Tentar novamente
                        </Button>
                    )}
                </div>
            );
        }
        const { min, max, last } = summarize(state.points);
        return (
            <>
                <dl className="flex flex-wrap gap-x-6 gap-y-2">
                    {[
                        ["Menor", min],
                        ["Maior", max],
                        ["Último", last],
                    ].map(([label, value]) => (
                        <div key={label}>
                            <dt className="text-xs text-(--color-muted)">{label}</dt>
                            <dd className="text-sm font-medium text-(--color-dark)">{formatCurrencyBRL(Number(value))}</dd>
                        </div>
                    ))}
                </dl>
                <div className="h-56" aria-hidden="true">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={state.points} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                            <CartesianGrid {...GRID_PROPS} />
                            <XAxis dataKey="date" {...AXIS_PROPS} minTickGap={24} tickFormatter={(date: string) => formatDateBR(date).slice(0, 5)} />
                            <YAxis
                                {...AXIS_PROPS}
                                width={52}
                                domain={["auto", "auto"]}
                                tickFormatter={(value: number) => value.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}
                            />
                            <Tooltip
                                {...TOOLTIP_PROPS}
                                formatter={(value) => formatCurrencyBRL(Number(value))}
                                labelFormatter={(date) => formatDateBR(String(date))}
                            />
                            <Line dataKey="close" name="Fechamento" stroke="var(--color-primary)" strokeWidth={2} dot={false} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </>
        );
    };

    return (
        <Card className="flex flex-col gap-3">
            <h3 className="text-base font-medium text-(--color-dark)">Preço nos últimos 3 meses</h3>
            {renderContent()}
        </Card>
    );
}
