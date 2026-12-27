import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { insightService, type InsightPage } from "@/features/insights/services/insight.service";
import { formatMonthYear, getGenerateErrorMessage, toPlainText } from "@/features/insights/utils/insightText";

export default function InsightsPage() {
    const [page, setPage] = useState(0);
    const [data, setData] = useState<InsightPage | null>(null);
    const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
    const [isGenerating, setIsGenerating] = useState(false);
    const [generateError, setGenerateError] = useState<string | null>(null);

    const load = useCallback(async (target: number) => {
        setStatus("loading");
        try {
            setData(await insightService.list(target));
            setStatus("ready");
        } catch {
            setStatus("error");
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load(page);
    }, [load, page]);

    const generate = async () => {
        setIsGenerating(true);
        setGenerateError(null);
        try {
            await insightService.generate();
            toast.success("Resumo do mês passado gerado.");
            // O item novo é o mais recente: está na primeira página.
            if (page === 0) await load(0);
            else setPage(0);
        } catch (error) {
            setGenerateError(getGenerateErrorMessage(error));
        }
        setIsGenerating(false);
    };

    const renderList = () => {
        if (status === "loading") {
            return (
                <Card>
                    <p role="status" className="text-sm text-(--color-muted)">
                        Carregando resumos...
                    </p>
                </Card>
            );
        }
        if (status === "error" || !data) {
            return (
                <Card className="flex flex-col items-start gap-3">
                    <p role="alert" className="text-sm text-(--color-muted)">
                        Não foi possível carregar os resumos.
                    </p>
                    <Button type="button" variant="secondary" onClick={() => void load(page)}>
                        Tentar novamente
                    </Button>
                </Card>
            );
        }
        if (data.content.length === 0) {
            return (
                <Card className="flex flex-col gap-2">
                    <h2 className="text-lg font-medium text-(--color-dark)">Nenhum resumo ainda</h2>
                    <p className="text-sm text-(--color-muted)">
                        Gere o primeiro para entender seus hábitos no mês passado.
                    </p>
                </Card>
            );
        }
        return (
            <>
                {data.content.map((item) => (
                    <Card key={item.id} className="flex flex-col gap-2">
                        <h2 className="text-lg font-medium text-(--color-dark) first-letter:uppercase">
                            {formatMonthYear(item.monthYear)}
                        </h2>
                        <p className="whitespace-pre-line break-words text-sm text-(--color-dark)">
                            {toPlainText(item.insight)}
                        </p>
                    </Card>
                ))}
                {data.totalPages > 1 && (
                    <nav aria-label="Paginação dos resumos" className="flex items-center justify-center gap-3">
                        <Button type="button" variant="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>
                            Anterior
                        </Button>
                        <span className="text-sm text-(--color-muted)">
                            {page + 1} de {data.totalPages}
                        </span>
                        <Button
                            type="button"
                            variant="secondary"
                            disabled={page + 1 >= data.totalPages}
                            onClick={() => setPage(page + 1)}
                        >
                            Próxima
                        </Button>
                    </nav>
                )}
            </>
        );
    };

    return (
        <div className="flex flex-col gap-6 p-4 md:p-8 max-w-2xl mx-auto w-full">
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-medium text-(--color-dark)">Insights</h1>
                <p className="text-sm text-(--color-muted)">Resumos mensais dos seus hábitos financeiros.</p>
            </div>
            <Button type="button" className="self-start" disabled={isGenerating} onClick={() => void generate()}>
                {isGenerating ? "Gerando, aguarde..." : "Gerar resumo do mês passado"}
            </Button>
            {generateError && (
                <p role="alert" className="text-sm text-(--color-danger-text)">
                    {generateError}
                </p>
            )}
            {renderList()}
        </div>
    );
}
