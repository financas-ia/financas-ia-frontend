import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Card from "@/components/ui/Card";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";
import type { MonthlyRevenuePoint } from "@/features/dashboard/types/dashboard";

interface MonthlyRevenueChartProps {
    data: MonthlyRevenuePoint[];
}

export default function MonthlyRevenueChart({ data }: MonthlyRevenueChartProps) {
    return (
        <Card className="flex flex-col gap-4">
            <h2 className="text-lg font-medium text-(--color-dark)">Receita mensal</h2>

            {data.length === 0 ? (
                <p className="text-sm text-(--color-muted) py-12 text-center">
                    Ainda não há receitas suficientes para exibir este gráfico.
                </p>
            ) : (
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-light)" opacity={0.3} />
                            <XAxis dataKey="label" stroke="var(--color-muted)" fontSize={12} tickLine={false} />
                            <YAxis stroke="var(--color-muted)" fontSize={12} tickLine={false} width={48} />
                            <Tooltip
                                formatter={(value) => formatCurrencyBRL(Number(value))}
                                contentStyle={{ borderRadius: 10, borderColor: "var(--color-light)" }}
                            />
                            <Line
                                type="monotone"
                                dataKey="receita"
                                name="Receita"
                                stroke="var(--color-primary)"
                                strokeWidth={2}
                                dot={{ r: 3 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}
        </Card>
    );
}
