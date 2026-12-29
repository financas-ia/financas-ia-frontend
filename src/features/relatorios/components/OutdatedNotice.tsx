import type { ReactNode } from "react";
import Card from "@/components/ui/Card";
import type { ReportTotals } from "@/features/relatorios/services/report.service";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";

const ROWS = [
    { key: "totalExpenses", label: "Gastos" },
    { key: "totalIncome", label: "Ganhos" },
    { key: "balance", label: "Saldo" },
    { key: "monthBudget", label: "Orçamento" },
] as const;

const format = (value: number | null) => (value == null ? "Sem valor" : formatCurrencyBRL(value));

/** Valor salvo ao lado do atual, quando os lançamentos mudaram depois do fechamento. */
export default function OutdatedNotice({
    saved,
    current,
    children,
}: {
    saved: ReportTotals;
    current: ReportTotals;
    children: ReactNode;
}) {
    return (
        <Card className="flex flex-col gap-3">
            <p role="status" className="text-sm font-medium text-(--color-warning-text)">
                Os lançamentos mudaram depois deste fechamento.
            </p>
            <table className="w-full text-sm text-(--color-dark)">
                <thead className="text-(--color-muted)">
                    <tr>
                        <th scope="col" className="text-left font-normal">
                            <span className="sr-only">Total</span>
                        </th>
                        <th scope="col" className="text-right font-normal">
                            Salvo
                        </th>
                        <th scope="col" className="text-right font-normal">
                            Atual
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {ROWS.filter(({ key }) => saved[key] != null || current[key] != null).map(({ key, label }) => (
                        <tr key={key}>
                            <th scope="row" className="py-1 text-left font-normal">
                                {label}
                            </th>
                            <td className="text-right">{format(saved[key])}</td>
                            <td className="text-right">{format(current[key])}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <p className="text-sm text-(--color-muted)">
                A planilha traz os lançamentos atuais e pode não bater com este fechamento.
            </p>
            <div className="flex flex-wrap gap-3">{children}</div>
        </Card>
    );
}
