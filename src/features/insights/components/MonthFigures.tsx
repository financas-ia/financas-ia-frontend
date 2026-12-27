import { useEffect, useState } from "react";
import Trend from "@/components/ui/Trend";
import { buildMonthlyFlow } from "@/features/dashboard/utils/dashboardInsights";
import { transactionService } from "@/features/transacoes/services/transaction.service";
import type { Transaction } from "@/features/transacoes/types/transaction";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";

const PAGE_SIZE = 100;

interface Figures {
    receitas: number;
    despesas: number;
    previous: { receitas: number; despesas: number };
}

function isoDate(year: number, month: number, day: number): string {
    const date = new Date(year, month, day);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/** Totais do mês do resumo e do anterior, a partir dos lançamentos. */
async function loadFigures(monthYear: string): Promise<Figures | null> {
    const [month, year] = monthYear.split("/").map(Number);
    if (!month || !year) return null;

    const range = { startDate: isoDate(year, month - 2, 1), endDate: isoDate(year, month, 0) };
    const transactions: Transaction[] = [];
    let total = 0;
    for (let page = 1; page === 1 || transactions.length < total; page++) {
        const result = await transactionService.list({ ...range, page, pageSize: PAGE_SIZE });
        if (result.data.length === 0) break;
        transactions.push(...result.data);
        total = result.total;
    }

    const points = buildMonthlyFlow(transactions, 2, new Date(year, month - 1, 1));
    const current = points.at(-1);
    if (!current) return null;
    return { ...current, previous: points.length > 1 ? points[0] : { receitas: 0, despesas: 0 } };
}

export default function MonthFigures({ monthYear }: { monthYear: string }) {
    const [figures, setFigures] = useState<Figures | null>(null);

    useEffect(() => {
        let active = true;
        // Os números são um complemento: se falharem, o resumo continua legível.
        loadFigures(monthYear)
            .then((result) => active && setFigures(result))
            .catch(() => {});
        return () => {
            active = false;
        };
    }, [monthYear]);

    if (!figures) return null;

    const balance = figures.receitas - figures.despesas;
    const tile = "flex flex-col gap-1 rounded-(--radius-md) bg-(--color-surface-sunken) p-3";

    return (
        <div className="flex flex-col gap-2">
            <dl className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <div className={tile}>
                    <dt className="text-xs text-(--color-muted)">Receitas</dt>
                    <dd className="text-lg font-semibold text-(--color-dark)">{formatCurrencyBRL(figures.receitas)}</dd>
                    <dd>
                        <Trend current={figures.receitas} previous={figures.previous.receitas} goodWhen="up" comparedTo="que no mês anterior" />
                    </dd>
                </div>
                <div className={tile}>
                    <dt className="text-xs text-(--color-muted)">Despesas</dt>
                    <dd className="text-lg font-semibold text-(--color-dark)">{formatCurrencyBRL(figures.despesas)}</dd>
                    <dd>
                        <Trend current={figures.despesas} previous={figures.previous.despesas} goodWhen="down" comparedTo="que no mês anterior" />
                    </dd>
                </div>
                <div className={tile}>
                    <dt className="text-xs text-(--color-muted)">{balance >= 0 ? "Sobrou no mês" : "Faltou no mês"}</dt>
                    <dd className={`text-lg font-semibold ${balance >= 0 ? "text-(--color-success-text)" : "text-(--color-danger-text)"}`}>
                        {formatCurrencyBRL(Math.abs(balance))}
                    </dd>
                </div>
            </dl>
            <p className="text-xs text-(--color-muted)">Valores calculados pelos lançamentos registrados hoje.</p>
        </div>
    );
}
