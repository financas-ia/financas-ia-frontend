import { useCallback, useEffect, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import { forecastService, type Forecast } from "@/features/previsao/services/forecast.service";
import { isAllowedMonth, monthLimits, toMonthValue } from "@/features/previsao/utils/months";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";

export default function PrevisaoPage() {
    const [month, setMonth] = useState(() => toMonthValue(new Date()));
    const [forecast, setForecast] = useState<Forecast | null>(null);
    const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
    // Só a resposta do pedido mais recente vale, para o mês exibido não trocar sozinho.
    const latestRequest = useRef(0);
    const { min, max } = monthLimits();
    const isValid = isAllowedMonth(month);

    const load = useCallback(async (target: string) => {
        const request = ++latestRequest.current;
        if (!isAllowedMonth(target)) return;
        setStatus("loading");
        try {
            const result = await forecastService.get(target);
            if (request !== latestRequest.current) return;
            setForecast(result);
            setStatus("ready");
        } catch {
            if (request === latestRequest.current) setStatus("error");
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load(month);
    }, [load, month]);

    const renderContent = () => {
        if (!isValid) return null;
        if (status === "loading") {
            return (
                <Card>
                    <p role="status" className="text-sm text-(--color-muted)">
                        Calculando a previsão...
                    </p>
                </Card>
            );
        }
        if (status === "error" || !forecast) {
            return (
                <Card className="flex flex-col items-start gap-3">
                    <p role="alert" className="text-sm text-(--color-muted)">
                        Não foi possível carregar a previsão.
                    </p>
                    <Button type="button" variant="secondary" onClick={() => void load(month)}>
                        Tentar novamente
                    </Button>
                </Card>
            );
        }
        if (forecast.insufficientData || forecast.total === null) {
            return (
                <Card className="flex flex-col gap-2">
                    <h2 className="text-lg font-medium text-(--color-dark)">Ainda não há histórico suficiente</h2>
                    <p className="text-sm text-(--color-muted)">
                        A previsão usa as despesas dos meses anteriores. Continue registrando lançamentos e volte
                        depois.
                    </p>
                </Card>
            );
        }

        const largest = forecast.categories[0]?.amount ?? 0;
        return (
            <>
                <Card className="flex flex-col gap-1">
                    <span className="text-sm text-(--color-muted)">Total previsto</span>
                    <strong className="text-3xl font-medium text-(--color-dark) break-words">
                        {formatCurrencyBRL(forecast.total)}
                    </strong>
                    <span className="text-xs text-(--color-muted)">
                        Estimativa a partir do seu histórico; o gasto real pode ser diferente.
                    </span>
                </Card>
                <Card className="flex flex-col gap-4">
                    <h2 className="text-lg font-medium text-(--color-dark)">Por categoria</h2>
                    <ul className="flex flex-col gap-3">
                        {forecast.categories.map((category) => (
                            <li key={category.categoryId} className="flex flex-col gap-1">
                                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                                    <span className="text-(--color-dark)">{category.categoryName}</span>
                                    <span className="text-(--color-dark)">{formatCurrencyBRL(category.amount)}</span>
                                </div>
                                <div aria-hidden="true" className="h-1.5 rounded-(--radius-full) bg-(--color-border)">
                                    <div
                                        className="h-full rounded-(--radius-full) bg-(--color-primary)"
                                        style={{ width: `${largest > 0 ? (category.amount / largest) * 100 : 0}%` }}
                                    />
                                </div>
                            </li>
                        ))}
                    </ul>
                </Card>
            </>
        );
    };

    return (
        <div className="flex flex-col gap-6 p-4 md:p-8 max-w-2xl mx-auto w-full">
            <h1 className="text-2xl font-medium text-(--color-dark)">Previsão de gastos</h1>
            <Input
                name="forecastMonth"
                label="Mês"
                type="month"
                min={min}
                max={max}
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                error={isValid ? undefined : "Escolha um mês entre 01/2000 e os próximos 12 meses."}
                wrapperClassName="flex flex-col gap-[5px] w-full max-w-[220px]"
            />
            {renderContent()}
        </div>
    );
}
