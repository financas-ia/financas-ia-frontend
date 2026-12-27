import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Card from "@/components/ui/Card";
import { AXIS_PROPS, GRID_PROPS, TOOLTIP_PROPS, formatAxisValue } from "@/features/dashboard/components/chartStyle";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";
import type { WeekdayBudgetPoint } from "@/features/dashboard/types/dashboard";

interface WeeklyBudgetChartProps {
    data: WeekdayBudgetPoint[];
}

export default function WeeklyBudgetChart({ data }: WeeklyBudgetChartProps) {
    const hasValues = data.some((point) => point.debito > 0 || point.credito > 0);

    return (
        <Card className="flex flex-col gap-4">
            <h2 className="text-lg font-medium text-(--color-dark)">Entradas e saídas nos últimos 7 dias</h2>

            {!hasValues ? (
                <p className="text-sm text-(--color-muted) py-12 text-center">
                    Nenhuma movimentação nos últimos 7 dias.
                </p>
            ) : (
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                            <CartesianGrid {...GRID_PROPS} />
                            <XAxis dataKey="label" {...AXIS_PROPS} />
                            <YAxis {...AXIS_PROPS} width={52} tickFormatter={formatAxisValue} />
                            <Tooltip {...TOOLTIP_PROPS} formatter={(value) => formatCurrencyBRL(Number(value))} />
                            <Legend itemSorter={null} formatter={(value) => <span className="text-(--color-dark)">{value}</span>} />
                            <Bar dataKey="debito" name="Despesas" fill="var(--color-chart-expense)" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="credito" name="Receitas" fill="var(--color-chart-income)" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}
        </Card>
    );
}
