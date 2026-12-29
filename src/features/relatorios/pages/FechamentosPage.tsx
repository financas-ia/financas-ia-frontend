import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import { reportService, type ClosingPage } from "@/features/relatorios/services/report.service";
import { currentReportMonth, FIRST_REPORT_MONTH, isReportMonth, monthLabel } from "@/features/relatorios/utils/month";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";

export default function FechamentosPage() {
    const navigate = useNavigate();
    const [params, setParams] = useSearchParams();
    const page = Math.max(1, Number(params.get("pagina")) || 1);
    const [data, setData] = useState<ClosingPage | null>(null);
    const [hasError, setHasError] = useState(false);
    const [month, setMonth] = useState("");
    const latestRequest = useRef(0);
    const canOpen = isReportMonth(month) && month < currentReportMonth();

    const load = useCallback(async (target: number) => {
        const request = ++latestRequest.current;
        setHasError(false);
        setData(null);
        try {
            const result = await reportService.closings(target - 1);
            if (request === latestRequest.current) setData(result);
        } catch {
            if (request === latestRequest.current) setHasError(true);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load(page);
    }, [load, page]);

    const renderList = () => {
        if (hasError) {
            return (
                <Card className="flex flex-col items-start gap-3">
                    <p role="alert" className="text-sm text-(--color-muted)">
                        Não foi possível carregar os fechamentos.
                    </p>
                    <Button type="button" variant="secondary" onClick={() => void load(page)}>
                        Tentar novamente
                    </Button>
                </Card>
            );
        }
        if (!data) {
            return (
                <Card>
                    <p role="status" className="text-sm text-(--color-muted)">
                        Carregando os fechamentos...
                    </p>
                </Card>
            );
        }
        if (data.content.length === 0) {
            return (
                <Card className="flex flex-col gap-2">
                    <h2 className="text-lg font-medium text-(--color-dark)">Nenhum fechamento ainda</h2>
                    <p className="text-sm text-(--color-muted)">
                        O primeiro é criado a partir do dia 5 do mês seguinte. Você também pode gerar o de um mês
                        anterior logo acima.
                    </p>
                </Card>
            );
        }
        return (
            <ul className="flex flex-col gap-3">
                {data.content.map((closing) => (
                    <li key={closing.month}>
                        <Link
                            to={closing.month}
                            className="block rounded-(--radius-lg) focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary)"
                        >
                            <Card className="flex flex-col gap-2">
                                <h2 className="text-lg font-medium text-(--color-dark) first-letter:uppercase">
                                    {monthLabel(closing.month)}
                                </h2>
                                <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-3">
                                    {[
                                        { label: "Gastos", value: closing.totalExpenses },
                                        { label: "Ganhos", value: closing.totalIncome },
                                        { label: "Saldo", value: closing.balance },
                                    ].map(({ label, value }) => (
                                        <div key={label} className="flex justify-between gap-2 sm:flex-col sm:gap-0">
                                            <dt className="text-sm text-(--color-muted)">{label}</dt>
                                            <dd className="text-(--color-dark)">{formatCurrencyBRL(value)}</dd>
                                        </div>
                                    ))}
                                </dl>
                            </Card>
                        </Link>
                    </li>
                ))}
            </ul>
        );
    };

    return (
        <>
            <form
                className="flex flex-wrap items-end gap-3"
                onSubmit={(e) => {
                    e.preventDefault();
                    if (canOpen) navigate(month);
                }}
            >
                <Input
                    name="closingMonth"
                    label="Ver outro mês"
                    type="month"
                    min={FIRST_REPORT_MONTH}
                    max={currentReportMonth()}
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    wrapperClassName="flex flex-col gap-[5px] w-full max-w-[220px]"
                />
                <Button type="submit" variant="secondary" disabled={!canOpen} className="md:!h-[40px]">
                    Abrir
                </Button>
            </form>
            {renderList()}
            {data && data.totalPages > 1 && (
                <nav aria-label="Paginação dos fechamentos" className="flex items-center justify-center gap-3">
                    <Button
                        type="button"
                        variant="secondary"
                        disabled={page <= 1}
                        onClick={() => setParams({ pagina: String(page - 1) })}
                    >
                        Anterior
                    </Button>
                    <span className="text-sm text-(--color-muted)">
                        Página {page} de {data.totalPages}
                    </span>
                    <Button
                        type="button"
                        variant="secondary"
                        disabled={page >= data.totalPages}
                        onClick={() => setParams({ pagina: String(page + 1) })}
                    >
                        Próximo
                    </Button>
                </nav>
            )}
        </>
    );
}
