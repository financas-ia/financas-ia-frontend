import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Card from "@/components/ui/Card";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";
import type { WeekdayBudgetPoint } from "@/features/dashboard/types/dashboard";

interface WeeklyBudgetChartProps {
    data: WeekdayBudgetPoint[];
}

export default function WeeklyBudgetChart({ data }: WeeklyBudgetChartProps) {
    const hasValues = data.some((point) => point.debito > 0 || point.credito > 0);

    return (
        <Card className="flex flex-col gap-4">
            <h2 className="text-lg font-medium text-(--color-dark)">Orçamento Preditivo</h2>

            {!hasValues ? (
                <p className="text-sm text-(--color-muted) py-12 text-center">
                    Nenhuma movimentação nos últimos 7 dias.
                </p>
            ) : (
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-light)" opacity={0.3} />
                            <XAxis dataKey="label" stroke="var(--color-muted)" fontSize={12} tickLine={false} />
                            <YAxis stroke="var(--color-muted)" fontSize={12} tickLine={false} width={48} />
                            <Tooltip
                                formatter={(value) => formatCurrencyBRL(Number(value))}
                                contentStyle={{ borderRadius: 10, borderColor: "var(--color-light)" }}
                            />
                            <Legend />
                            <Bar dataKey="debito" name="Débito" fill="var(--color-danger)" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="credito" name="Crédito" fill="var(--color-success)" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}
        </Card>
    );
}
