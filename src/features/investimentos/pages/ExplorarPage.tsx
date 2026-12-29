import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import LoadError from "@/features/investimentos/components/LoadError";
import { useRemote } from "@/features/investimentos/hooks/useRemote";
import { marketService } from "@/features/investimentos/services/market.service";
import {
    formatChange,
    formatMarketPrice,
    MARKET_TYPES,
    marketTypeLabel,
    readMarketParams,
} from "@/features/investimentos/utils/market";
import { formatDateTime } from "@/features/investimentos/utils/portfolio";

const DEBOUNCE_MS = 400;

/** Seta e cor reforçam o sinal que já está no texto. */
function DayChange({ change }: { change: number | null }) {
    const direction = change === null || change === 0 ? 0 : Math.sign(change);
    const Icon = direction > 0 ? ArrowUpRight : direction < 0 ? ArrowDownRight : Minus;
    const tone = direction > 0 ? "text-(--color-success-text)" : direction < 0 ? "text-(--color-danger-text)" : "";

    return (
        <p className="flex items-center gap-1 text-xs text-(--color-muted) sm:justify-end">
            Variação do dia:
            {change !== null && <Icon className={`h-3.5 w-3.5 shrink-0 ${tone}`} aria-hidden="true" />}
            <span className={`font-semibold ${tone}`}>{formatChange(change)}</span>
        </p>
    );
}

export default function ExplorarPage() {
    const [params, setParams] = useSearchParams();
    const { search, type, page } = readMarketParams(params);
    const [text, setText] = useState(search);
    const [urlSearch, setUrlSearch] = useState(search);

    // A URL mudou por fora (voltar, clicar na aba): o campo acompanha.
    if (urlSearch !== search) {
        setUrlSearch(search);
        if (text.trim() !== search) setText(search);
    }

    const update = useCallback(
        (next: { busca?: string; tipo?: string; pagina?: number }) => {
            setParams(
                (current) => {
                    const merged = new URLSearchParams(current);
                    for (const [key, value] of Object.entries({ pagina: 1, ...next })) {
                        if (!value || (key === "pagina" && value === 1)) merged.delete(key);
                        else merged.set(key, String(value));
                    }
                    return merged;
                },
                { replace: true },
            );
        },
        [setParams],
    );

    useEffect(() => {
        if (text.trim() === search) return;
        const timer = setTimeout(() => update({ busca: text.trim() }), DEBOUNCE_MS);
        return () => clearTimeout(timer);
    }, [text, search, update]);

    const fetchAssets = useCallback(() => marketService.assets({ search, type, page }), [search, type, page]);
    const assets = useRemote(fetchAssets);
    const { data } = assets;

    const clearFilters = () => {
        setText("");
        update({ busca: "", tipo: "" });
    };

    const renderList = () => {
        if (assets.failed) return <LoadError message="Não foi possível carregar os ativos." onRetry={assets.retry} />;
        if (!data) {
            return (
                <Card>
                    <p role="status" className="text-sm text-(--color-muted)">
                        Carregando ativos...
                    </p>
                </Card>
            );
        }
        if (data.content.length === 0) {
            const loading = data.syncedAt === null;
            return (
                <Card className="flex flex-col items-start gap-3">
                    <p role="status" className="text-sm text-(--color-dark)">
                        {loading ? "A lista de ativos ainda está sendo carregada" : "Nenhum ativo encontrado"}
                    </p>
                    <Button type="button" variant="secondary" onClick={loading ? assets.retry : clearFilters}>
                        {loading ? "Atualizar" : "Limpar busca"}
                    </Button>
                </Card>
            );
        }
        return (
            <>
                <ul aria-busy={assets.isLoading} className="flex flex-col gap-3">
                    {data.content.map((asset) => (
                        <li key={asset.code}>
                            <Card className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                <div className="min-w-0">
                                    <h2 className="text-base font-medium text-(--color-dark)">{asset.code}</h2>
                                    <p className="break-words text-sm text-(--color-muted)">{asset.name}</p>
                                    <Badge className="mt-1">{marketTypeLabel(asset.type)}</Badge>
                                </div>
                                <div className="shrink-0 sm:text-right">
                                    <p className="text-sm font-medium text-(--color-dark)">{formatMarketPrice(asset.price)}</p>
                                    <DayChange change={asset.changePercent} />
                                </div>
                            </Card>
                        </li>
                    ))}
                </ul>
                {data.totalPages > 1 && (
                    <nav aria-label="Paginação dos ativos" className="flex items-center justify-center gap-3">
                        <Button type="button" variant="secondary" disabled={assets.isLoading || page === 0} onClick={() => update({ pagina: page })}>
                            Anterior
                        </Button>
                        <span aria-live="polite" className="text-sm text-(--color-muted)">
                            {data.page + 1} de {data.totalPages}
                        </span>
                        <Button type="button" variant="secondary" disabled={assets.isLoading || page >= data.totalPages - 1} onClick={() => update({ pagina: page + 2 })}>
                            Próxima
                        </Button>
                    </nav>
                )}
            </>
        );
    };

    return (
        <div className="flex flex-col gap-3 pb-1">
            <div className="grid gap-3 sm:grid-cols-2">
                <Input
                    id="busca-ativo"
                    label="Buscar por código ou nome"
                    type="search"
                    maxLength={60}
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    wrapperClassName="flex flex-col gap-[5px]"
                />
                <Select
                    id="tipo-ativo"
                    label="Tipo"
                    value={type}
                    onChange={(event) => update({ tipo: event.target.value })}
                    options={[{ value: "", label: "Todos" }, ...MARKET_TYPES]}
                    wrapperClassName="w-full"
                />
            </div>
            {renderList()}
            {data && (
                <div className="flex flex-col gap-1 text-xs text-(--color-muted)">
                    <p>{data.disclaimer}</p>
                    <p>
                        Fonte: {data.source}
                        {data.syncedAt && ` · Consultado em ${formatDateTime(data.syncedAt)}`}
                    </p>
                </div>
            )}
        </div>
    );
}
