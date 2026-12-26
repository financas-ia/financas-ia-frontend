import { useState, type FormEvent } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import ProgressBar from "@/components/ui/ProgressBar";
import { useMonthBudget } from "@/features/orcamentos/hooks/useMonthBudget";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";
import { formatCurrencyInputDisplay, maskCurrencyInput } from "@/lib/currencyMask";

export default function MonthBudgetCard() {
    const { monthBudget, monthExpenses, isLoading, hasError, isSaving, reload, save } = useMonthBudget();
    const [isEditing, setIsEditing] = useState(false);
    const [value, setValue] = useState("");
    const [fieldError, setFieldError] = useState("");

    const startEditing = () => {
        setValue(monthBudget != null ? monthBudget.toFixed(2) : "");
        setFieldError("");
        setIsEditing(true);
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        const amount = Number(value);
        if (!(amount > 0)) {
            setFieldError("Informe um valor maior que zero.");
            return;
        }
        if (await save(amount)) {
            setIsEditing(false);
            setValue("");
        }
    };

    const renderContent = () => {
        if (isLoading) {
            return <p role="status" className="text-sm text-(--color-muted)">Carregando orçamento…</p>;
        }

        if (hasError) {
            return (
                <>
                    <p role="alert" className="text-sm text-(--color-muted)">Não foi possível carregar o orçamento.</p>
                    <Button type="button" variant="secondary" className="self-start" onClick={reload}>
                        Tentar novamente
                    </Button>
                </>
            );
        }

        if (monthBudget == null || isEditing) {
            return (
                <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
                    {monthBudget == null && (
                        <p className="text-sm text-(--color-muted)">
                            Defina quanto pretende gastar neste mês para acompanhar o consumo.
                        </p>
                    )}
                    <Input
                        name="monthBudget"
                        label="Valor do orçamento"
                        type="text"
                        inputMode="numeric"
                        placeholder="R$ 0,00"
                        value={formatCurrencyInputDisplay(value)}
                        onChange={(event) => {
                            setValue(maskCurrencyInput(event.target.value));
                            setFieldError("");
                        }}
                        error={fieldError}
                    />
                    <div className="flex gap-3">
                        <Button type="submit" disabled={isSaving}>
                            {isSaving ? "Salvando..." : "Salvar orçamento"}
                        </Button>
                        {monthBudget != null && (
                            <Button type="button" variant="secondary" onClick={() => setIsEditing(false)} disabled={isSaving}>
                                Cancelar
                            </Button>
                        )}
                    </div>
                </form>
            );
        }

        const percent = (monthExpenses / monthBudget) * 100;

        return (
            <>
                <p className="text-sm text-(--color-muted)">
                    {formatCurrencyBRL(monthExpenses)} gasto de {formatCurrencyBRL(monthBudget)}
                </p>
                <ProgressBar
                    percent={percent}
                    variant={percent >= 100 ? "danger" : "primary"}
                    aria-label="Percentual do orçamento do mês já utilizado"
                    valueText={percent > 100 ? `${Math.round(percent)}%` : undefined}
                />
                <Button type="button" variant="secondary" className="self-start" onClick={startEditing}>
                    Editar orçamento
                </Button>
            </>
        );
    };

    return (
        <Card className="flex flex-col gap-3">
            <h2 className="text-lg font-medium text-(--color-dark)">Orçamento do mês</h2>
            {renderContent()}
        </Card>
    );
}
