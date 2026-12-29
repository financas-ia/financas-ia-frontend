import { useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import SimulationResult from "@/features/investimentos/components/SimulationResult";
import {
    simulationService,
    type CurrentAllocation,
    type Simulation,
} from "@/features/investimentos/services/simulation.service";
import { getSimulationError } from "@/features/investimentos/utils/simulationError";
import {
    ASSET_CLASSES,
    FULL,
    initialPercents,
    isPercentTyping,
    keepUnchanged,
    sumHundredths,
    sumMessage,
    toHundredths,
} from "@/features/investimentos/utils/simulation";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";
import { formatCurrencyInputDisplay, maskCurrencyInput } from "@/lib/currencyMask";

export default function SimulationForm({ allocation }: { allocation: CurrentAllocation }) {
    const isEmpty = allocation.total <= 0;
    const [percents, setPercents] = useState(() => initialPercents(allocation.classes));
    const [amount, setAmount] = useState("");
    const [result, setResult] = useState<Simulation | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isSending, setIsSending] = useState(false);

    const sum = sumHundredths(percents);
    const hasAmount = Number(amount) > 0;
    const canSubmit = sum === FULL && (!isEmpty || hasAmount) && !isSending;

    /** Um resultado antigo não corresponde aos campos novos. */
    const clear = () => {
        setResult(null);
        setError(null);
    };

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        if (!canSubmit) return;
        setIsSending(true);
        clear();
        try {
            const targets = ASSET_CLASSES.map(({ code }) => ({
                assetClass: code,
                percent: toHundredths(percents[code]) / 100,
            }));
            const simulation = await simulationService.simulate(targets, hasAmount ? Number(amount) : undefined);
            setResult(keepUnchanged(simulation, percents, initialPercents(allocation.classes)));
        } catch (failure) {
            setError(getSimulationError(failure));
        }
        setIsSending(false);
    };

    return (
        <div className="flex flex-col gap-4 pb-1">
            <Card>
                <form noValidate onSubmit={submit} className="flex flex-col gap-4">
                    <p className="text-sm text-(--color-muted)">
                        {isEmpty
                            ? "Escolha os percentuais e informe um valor para ver a divisão em reais."
                            : "Os campos começam com a sua divisão atual. Mude os percentuais para ver a diferença em reais."}
                    </p>
                    <fieldset disabled={isSending} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <legend className="sr-only">Percentual por classe</legend>
                        {ASSET_CLASSES.map(({ code, label }) => (
                            <Input
                                key={code}
                                id={`percentual-${code}`}
                                label={`${label} (%)`}
                                inputMode="decimal"
                                value={percents[code]}
                                wrapperClassName="flex flex-col gap-[5px]"
                                onChange={(event) => {
                                    if (!isPercentTyping(event.target.value)) return;
                                    setPercents({ ...percents, [code]: event.target.value });
                                    clear();
                                }}
                            />
                        ))}
                        <Input
                            id="valor-total"
                            label={isEmpty ? "Valor total (obrigatório)" : "Valor total (opcional)"}
                            inputMode="numeric"
                            required={isEmpty}
                            placeholder={isEmpty ? "R$ 0,00" : formatCurrencyBRL(allocation.total)}
                            value={formatCurrencyInputDisplay(amount)}
                            wrapperClassName="flex flex-col gap-[5px] sm:col-span-2"
                            onChange={(event) => {
                                setAmount(maskCurrencyInput(event.target.value));
                                clear();
                            }}
                        />
                    </fieldset>
                    <p role="status" className={`text-sm ${sum === FULL ? "text-(--color-muted)" : "text-(--color-warning-text)"}`}>
                        {sumMessage(sum)}
                    </p>
                    {error && (
                        <p role="alert" className="text-sm text-(--color-danger-text)">
                            {error}
                        </p>
                    )}
                    <Button type="submit" disabled={!canSubmit} className="self-start">
                        {isSending ? "Simulando..." : "Simular"}
                    </Button>
                </form>
            </Card>
            {result && <SimulationResult result={result} />}
        </div>
    );
}
