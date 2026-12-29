import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import DayChange from "@/features/investimentos/components/DayChange";
import LoadError from "@/features/investimentos/components/LoadError";
import { useRemote } from "@/features/investimentos/hooks/useRemote";
import { marketService } from "@/features/investimentos/services/market.service";
import {
    formatMarketPrice,
    MARKET_TYPES,
    marketTypeLabel,
    readMarketParams,
} from "@/features/investimentos/utils/market";
import { formatDateTime } from "@/features/investimentos/utils/portfolio";

const DEBOUNCE_MS = 400;

export default function ExplorarPage() {
    const [params, setParams] = useSearchParams();
    const { search, type, page } = readMarketParams(params);
    const { search: listSearch } = useLocation();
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
                            <Link
                                to={asset.code}
                                state={{ listSearch }}
                                className="block rounded-(--radius-md) focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary)"
                            >
                                <Card className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="min-w-0">
                                        <h2 className="text-base font-medium text-(--color-dark)">{asset.code}</h2>
                                        <p className="break-words text-sm text-(--color-muted)">{asset.name}</p>
                                        <Badge className="mt-1">{marketTypeLabel(asset.type)}</Badge>
                                    </div>
                                    <div className="shrink-0 sm:text-right">
                                        <p className="text-sm font-medium text-(--color-dark)">{formatMarketPrice(asset.price)}</p>
                                        <DayChange change={asset.changePercent} className="sm:justify-end" />
                                    </div>
                                </Card>
                            </Link>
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
                    onClear={() => setText("")}
                    wrapperClassName="flex flex-col gap-[5px]"
                />
                <Select
                    id="tipo-ativo"
                    label="Tipo"
                    value={type}
                    onChange={(tipo) => update({ tipo })}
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
