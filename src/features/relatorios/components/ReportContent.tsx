import { Link } from "react-router-dom";
import BudgetProgress from "@/components/ui/BudgetProgress";
import Card from "@/components/ui/Card";
import CategoryList from "@/features/relatorios/components/CategoryList";
import type { MonthlyReport } from "@/features/relatorios/services/report.service";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";

function Total({ label, value, tone = "text-(--color-dark)" }: { label: string; value: number; tone?: string }) {
    return (
        <>
            <span className="text-sm text-(--color-muted)">{label}</span>
            <strong className={`text-2xl font-medium break-words ${tone}`}>{formatCurrencyBRL(value)}</strong>
        </>
    );
}

/** Resumo de um mês com lançamentos. */
export default function ReportContent({ report }: { report: MonthlyReport }) {
    // Partes dos gastos, não valores a mais.
    const included = [
        { label: "em transferências", value: report.transfersTotal },
        { label: "em investimentos", value: report.investmentsTotal },
    ].filter((part) => part.value > 0);

    return (
        <>
            <div className="grid gap-4 sm:grid-cols-3">
                <Card className="flex flex-col gap-1 min-w-0">
                    <Total label="Gastos" value={report.totalExpenses} />
                    {included.length > 0 && (
                        <span className="text-xs text-(--color-muted)">
                            dos quais{" "}
                            {included.map((part) => `${formatCurrencyBRL(part.value)} ${part.label}`).join(" e ")}
                        </span>
                    )}
                </Card>
                <Card className="flex flex-col gap-1 min-w-0">
                    <Total label="Ganhos" value={report.totalIncome} />
                </Card>
                <Card className="flex flex-col gap-1 min-w-0">
                    <Total
                        label="Saldo"
                        value={report.balance}
                        tone={report.balance < 0 ? "text-(--color-danger-text)" : "text-(--color-success-text)"}
                    />
                </Card>
            </div>

            <Card className="flex flex-col gap-3">
                <h2 className="text-lg font-medium text-(--color-dark)">Orçamento do mês</h2>
                {report.monthBudget != null ? (
                    <BudgetProgress spent={report.totalExpenses} budget={report.monthBudget} />
                ) : (
                    // O orçamento só pode ser definido para o mês atual.
                    <p className="text-sm text-(--color-muted)">
                        {report.status === "PARTIAL"
                            ? "Você ainda não definiu um orçamento para este mês. "
                            : "Este mês ficou sem orçamento. "}
                        <Link to="/orcamentos" className="font-medium text-(--color-primary) underline">
                            {report.status === "PARTIAL" ? "Definir orçamento" : "Definir o do mês atual"}
                        </Link>
                    </p>
                )}
            </Card>

            <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
                <CategoryList
                    title="Gastos por categoria"
                    categories={report.expenseCategories}
                    total={report.totalExpenses}
                    emptyText="Nenhum gasto neste mês."
                    barClassName="bg-(--color-chart-expense)"
                    refundAdjustment={report.refundAdjustment}
                />
                <CategoryList
                    title="Ganhos por categoria"
                    categories={report.incomeCategories}
                    total={report.totalIncome}
                    emptyText="Nenhum ganho neste mês."
                    barClassName="bg-(--color-chart-income)"
                />
            </div>
        </>
    );
}
