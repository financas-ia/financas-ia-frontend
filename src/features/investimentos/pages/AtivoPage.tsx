import { useCallback } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import axios from "axios";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import DayChange from "@/features/investimentos/components/DayChange";
import LoadError from "@/features/investimentos/components/LoadError";
import PriceHistoryCard from "@/features/investimentos/components/PriceHistoryCard";
import { useRemote } from "@/features/investimentos/hooks/useRemote";
import { marketService } from "@/features/investimentos/services/market.service";
import { formatMarketPrice, marketTypeLabel } from "@/features/investimentos/utils/market";
import { formatDateTime, NOT_INFORMED } from "@/features/investimentos/utils/portfolio";

const LINK = "text-sm font-medium text-(--color-primary) underline underline-offset-2";

export default function AtivoPage() {
    const { code = "" } = useParams();
    // Outro código é outra página: nada do ativo anterior fica na tela.
    return <Ativo key={code} code={code} />;
}

function Ativo({ code }: { code: string }) {
    const location = useLocation();
    const listSearch = (location.state as { listSearch?: string } | null)?.listSearch ?? "";
    const backTo = `/investimentos/explorar${listSearch}`;

    const fetchAsset = useCallback(
        () =>
            marketService.detail(code).catch((error: unknown) => {
                if (axios.isAxiosError(error) && error.response?.status === 404) return "notFound" as const;
                throw error;
            }),
        [code],
    );
    const { data, failed, retry } = useRemote(fetchAsset);

    const back = (
        <Link to={backTo} className={`${LINK} self-start`}>
            Voltar à busca
        </Link>
    );

    if (failed) return <LoadError message="Não foi possível carregar o ativo." onRetry={retry} />;
    if (!data) {
        return (
            <Card>
                <p role="status" className="text-sm text-(--color-muted)">
                    Carregando ativo...
                </p>
            </Card>
        );
    }
    if (data === "notFound") {
        return (
            <Card className="flex flex-col gap-3">
                <p role="status" className="text-sm text-(--color-dark)">
                    Ativo não encontrado
                </p>
                {back}
            </Card>
        );
    }

    return (
        <div className="flex flex-col gap-3 pb-1">
            {back}
            <Card className="flex flex-col gap-2">
                <h2 className="text-xl font-medium text-(--color-dark)">{data.code}</h2>
                <p className="break-words text-sm text-(--color-muted)">{data.name}</p>
                <Badge className="self-start">{marketTypeLabel(data.type)}</Badge>
                <p className="text-sm text-(--color-muted)">Setor: {data.sector ?? NOT_INFORMED}</p>
                <p className="text-lg font-medium text-(--color-dark)">{formatMarketPrice(data.price)}</p>
                <DayChange change={data.changePercent} />
                {data.owned && (
                    <p className="text-sm text-(--color-dark)">
                        Você tem este ativo.{" "}
                        <Link to="/investimentos/carteira" className={LINK}>
                            Ver na Carteira
                        </Link>
                    </p>
                )}
            </Card>
            {[
                ["O que é", data.typeDescription],
                ["Riscos", data.typeRisks],
            ].map(([title, text]) => (
                <Card key={title} className="flex flex-col gap-2">
                    <h3 className="text-base font-medium text-(--color-dark)">{title}</h3>
                    <p className="text-sm text-(--color-dark)">{text}</p>
                </Card>
            ))}
            <PriceHistoryCard code={data.code} />
            <div className="flex flex-col gap-1 text-xs text-(--color-muted)">
                <p>{data.disclaimer}</p>
                <p>
                    Fonte: {data.source}
                    {data.syncedAt && ` · Consultado em ${formatDateTime(data.syncedAt)}`}
                </p>
            </div>
        </div>
    );
}
