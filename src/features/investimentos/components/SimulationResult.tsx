import Card from "@/components/ui/Card";
import type { Simulation } from "@/features/investimentos/services/simulation.service";
import { formatPercent, formatProfit } from "@/features/investimentos/utils/portfolio";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";

/** Atual e simulado lado a lado, por classe. A diferença não tem cor: não é ganho nem perda. */
export default function SimulationResult({ result }: { result: Simulation }) {
    return (
        <section aria-labelledby="resultado" className="flex flex-col gap-3">
            <h2 id="resultado" className="text-lg font-medium text-(--color-dark)">
                Resultado da simulação
            </h2>
            <p className="text-sm text-(--color-muted)">
                Total atual: {formatCurrencyBRL(result.currentTotal)} · Total simulado: {formatCurrencyBRL(result.simulatedTotal)}
            </p>
            <ul className="flex flex-col gap-3">
                {result.classes.map((item) => (
                    <li key={item.assetClass}>
                        <Card className="flex flex-col gap-2">
                            <h3 className="text-sm font-medium text-(--color-dark)">{item.label}</h3>
                            <dl className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                {[
                                    ["Atual", `${formatCurrencyBRL(item.currentAmount)} (${formatPercent(item.currentPercent)})`],
                                    ["Simulado", `${formatCurrencyBRL(item.simulatedAmount)} (${formatPercent(item.simulatedPercent)})`],
                                    ["Diferença", formatProfit(item.difference)],
                                ].map(([label, value]) => (
                                    <div key={label}>
                                        <dt className="text-xs text-(--color-muted)">{label}</dt>
                                        <dd className="text-sm text-(--color-dark)">{value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </Card>
                    </li>
                ))}
            </ul>
            <Card className="flex flex-col gap-1">
                <p className="text-sm text-(--color-dark)">Nada foi salvo nem movimentado.</p>
                <p className="text-xs text-(--color-muted)">{result.disclaimer}</p>
            </Card>
        </section>
    );
}
