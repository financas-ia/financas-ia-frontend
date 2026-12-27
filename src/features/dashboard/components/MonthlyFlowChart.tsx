import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Card from "@/components/ui/Card";
import { AXIS_PROPS, GRID_PROPS, TOOLTIP_PROPS, formatAxisValue } from "@/features/dashboard/components/chartStyle";
import type { MonthlyFlowPoint } from "@/features/dashboard/utils/dashboardInsights";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";

export default function MonthlyFlowChart({ data }: { data: MonthlyFlowPoint[] }) {
    return (
        <Card className="flex flex-col gap-4">
            <div>
                <h2 className="text-lg font-medium text-(--color-dark)">Receitas e despesas por mês</h2>
                <p className="text-xs text-(--color-muted)">Últimos 6 meses; o mês atual ainda está em andamento.</p>
            </div>
            {data.length === 0 ? (
                <p className="text-sm text-(--color-muted) py-12 text-center">Ainda não há lançamentos para comparar.</p>
            ) : (
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barGap={2}>
                            <CartesianGrid {...GRID_PROPS} />
                            <XAxis dataKey="label" {...AXIS_PROPS} />
                            <YAxis {...AXIS_PROPS} width={52} tickFormatter={formatAxisValue} />
                            <Tooltip {...TOOLTIP_PROPS} formatter={(value) => formatCurrencyBRL(Number(value))} />
                            <Legend itemSorter={null} formatter={(value) => <span className="text-(--color-dark)">{value}</span>} />
                            <Bar dataKey="receitas" name="Receitas" fill="var(--color-chart-income)" radius={[4, 4, 0, 0]} maxBarSize={28} />
                            <Bar dataKey="despesas" name="Despesas" fill="var(--color-chart-expense)" radius={[4, 4, 0, 0]} maxBarSize={28} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}
        </Card>
    );
}
