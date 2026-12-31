import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { TOOLTIP_PROPS } from "@/features/dashboard/components/chartStyle";
import DayChange from "@/features/investimentos/components/DayChange";
import type { CitedAsset } from "@/features/investimentos/services/investment.service";
import { marketService } from "@/features/investimentos/services/market.service";
import { historyStats, pollHistory, type HistoryState } from "@/features/investimentos/utils/history";
import { formatChange, formatMarketPrice, marketTypeLabel } from "@/features/investimentos/utils/market";
import { formatDateTime, NOT_INFORMED } from "@/features/investimentos/utils/portfolio";
import { formatCurrencyBRL, formatDateBR } from "@/features/transacoes/utils/format";

/** Ativo citado na resposta: só dados, sem julgamento. */
export default function CitedAssetCard({ asset, onNavigate }: { asset: CitedAsset; onNavigate?: () => void }) {
    const [state, setState] = useState<HistoryState>({ phase: "searching" });
    const [attempt, setAttempt] = useState(0);
    const { code } = asset;

    useEffect(() => pollHistory(() => marketService.history(code), setState), [code, attempt]);

    const stats =
        asset.history?.status === "READY" ? asset.history : state.phase === "ready" ? historyStats(state.points) : null;
    const missing = state.phase === "searching" ? "Buscando…" : NOT_INFORMED;
    const extreme = (point: { date: string; close: number } | null | undefined) =>
        point ? `${formatCurrencyBRL(point.close)} em ${formatDateBR(point.date)}` : missing;

    const rows = [
        ["No período", stats?.periodChange != null ? formatChange(stats.periodChange) : missing],
        ["Em cerca de 30 dias", stats?.monthChange != null ? formatChange(stats.monthChange) : missing],
        ["Mínima", extreme(stats?.min)],
        ["Máxima", extreme(stats?.max)],
    ];

    return (
        <article className="flex w-full min-w-0 flex-col gap-2 rounded-(--radius-md) border border-(--color-border-strong) bg-(--color-surface) p-3">
            <div>
                <div className="flex flex-wrap items-center justify-between gap-x-3">
                    <h4 className="text-base font-semibold">
                        <Link
                            to={`/investimentos/explorar/${encodeURIComponent(code)}`}
                            onClick={onNavigate}
                            className="inline-flex min-h-6 items-center text-(--color-primary-text) underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary)"
                        >
                            {code}
                        </Link>
                    </h4>
                    <p className="text-base font-semibold tabular-nums text-(--color-dark)">{formatMarketPrice(asset.price)}</p>
                </div>
                <DayChange change={asset.changePercent} className="justify-end" />
                <p className="break-words text-xs text-(--color-muted)">{asset.name}</p>
                <p className="break-words text-xs text-(--color-muted)">
                    {marketTypeLabel(asset.type)} · Setor: {asset.sector ?? NOT_INFORMED}
                </p>
            </div>

            {asset.priceOutdated && (
                <p className="text-xs font-medium text-(--color-warning-text)">Preço desatualizado.</p>
            )}

            {state.phase === "ready" ? (
                <div className="h-24 w-full" aria-hidden="true">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={state.points} margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
                            <XAxis dataKey="date" hide />
                            <YAxis hide domain={["auto", "auto"]} />
                            <Tooltip
                                {...TOOLTIP_PROPS}
                                formatter={(value) => formatCurrencyBRL(Number(value))}
                                labelFormatter={(date) => formatDateBR(String(date))}
                            />
                            <Line dataKey="close" name="Fechamento" stroke="var(--color-primary)" strokeWidth={2} dot={false} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            ) : (
                <p role="status" className="text-xs text-(--color-muted)">
                    {state.phase === "searching" ? "Buscando histórico…" : "Histórico indisponível no momento."}
                    {state.phase === "unavailable" && state.canRetry && (
                        <button
                            type="button"
                            onClick={() => {
                                setState({ phase: "searching" });
                                setAttempt((n) => n + 1);
                            }}
                            className="ml-2 min-h-6 font-semibold underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary)"
                        >
                            Tentar novamente
                        </button>
                    )}
                </p>
            )}

            <dl className="flex flex-col gap-1 text-xs">
                {rows.map(([label, value]) => (
                    <div key={label} className="flex flex-wrap justify-between gap-x-3">
                        <dt className="text-(--color-muted)">{label}</dt>
                        <dd className="font-medium tabular-nums text-(--color-dark)">{value}</dd>
                    </div>
                ))}
            </dl>

            <p className="text-xs text-(--color-muted)">
                Fonte: {asset.source}
                {asset.consultedAt && `, consultada em ${formatDateTime(asset.consultedAt)}`}. Fechamentos não ajustados.
            </p>
        </article>
    );
}
