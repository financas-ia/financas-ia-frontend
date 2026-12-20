import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import Card from "@/components/ui/Card";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";
import { colorForCategory } from "@/features/dashboard/utils/dashboardCalculations";
import type { CategorySlice } from "@/features/dashboard/types/dashboard";

interface CategoryDonutChartProps {
    data: CategorySlice[];
}

export default function CategoryDonutChart({ data }: CategoryDonutChartProps) {
    return (
        <Card className="flex flex-col gap-4">
            <h2 className="text-lg font-medium text-(--color-dark)">Gastos por categoria</h2>

            {data.length === 0 ? (
                <p className="text-sm text-(--color-muted) py-12 text-center">
                    Ainda não há despesas categorizadas este mês.
                </p>
            ) : (
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                dataKey="total"
                                nameKey="category"
                                innerRadius="55%"
                                outerRadius="80%"
                                paddingAngle={2}
                            >
                                {data.map((slice) => (
                                    <Cell key={slice.category} fill={colorForCategory(slice.category)} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value) => formatCurrencyBRL(Number(value))} />
                            <Legend verticalAlign="bottom" height={36} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            )}
        </Card>
    );
}
