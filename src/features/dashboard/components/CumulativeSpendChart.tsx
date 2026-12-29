import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Card from "@/components/ui/Card";
import { AXIS_PROPS, GRID_PROPS, TOOLTIP_PROPS, formatAxisValue } from "@/features/dashboard/components/chartStyle";
import { buildForecastLine, type CumulativePoint } from "@/features/dashboard/utils/dashboardInsights";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";

interface CumulativeSpendChartProps {
    data: CumulativePoint[];
    /** Orçamento do mês, quando definido. */
    budget: number | null;
}

export default function CumulativeSpendChart({ data, budget }: CumulativeSpendChartProps) {
    const hasValues = data.some((point) => (point.atual ?? 0) > 0 || (point.anterior ?? 0) > 0);
    const series = buildForecastLine(data);
    const hasForecast = series.some((point) => point.previsto !== null);

    return (
        <Card className="flex flex-col gap-4">
            <div>
                <h2 className="text-lg font-medium text-(--color-dark)">Ritmo de gastos no mês</h2>
                <p className="text-xs text-(--color-muted)">
                    Despesas somadas dia a dia, contra o mês anterior{budget ? " e o orçamento" : ""}.
                    {hasForecast ? " A linha tracejada é a previsão no ritmo atual." : ""}
                </p>
            </div>
            {!hasValues ? (
                <p className="text-sm text-(--color-muted) py-12 text-center">Ainda não há despesas para acompanhar.</p>
            ) : (
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={series} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                            <CartesianGrid {...GRID_PROPS} />
                            <XAxis dataKey="day" {...AXIS_PROPS} />
                            <YAxis
                                {...AXIS_PROPS}
                                width={52}
                                tickFormatter={formatAxisValue}
                                domain={[0, (max: number) => Math.ceil(Math.max(max, budget ?? 0))]}
                            />
                            <Tooltip
                                {...TOOLTIP_PROPS}
                                formatter={(value) => formatCurrencyBRL(Number(value))}
                                labelFormatter={(day) => `Até o dia ${day}`}
                            />
                            <Legend formatter={(value) => <span className="text-(--color-dark)">{value}</span>} />
                            {budget ? (
                                <ReferenceLine
                                    y={budget}
                                    stroke="var(--color-warning)"
                                    label={{ value: "Orçamento", position: "insideTopLeft", fill: "var(--color-muted)", fontSize: 12 }}
                                />
                            ) : null}
                            <Line dataKey="anterior" name="Mês anterior" stroke="var(--color-muted)" strokeWidth={1.5} legendType="plainline" dot={false} />
                            <Line dataKey="atual" name="Este mês" stroke="var(--color-primary)" strokeWidth={2.5} legendType="plainline" dot={false} />
                            {hasForecast ? (
                                <Line dataKey="previsto" name="Previsto" stroke="var(--color-primary)" strokeWidth={2.5} strokeDasharray="6 5" legendType="plainline" dot={false} />
                            ) : null}
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}
        </Card>
    );
}
