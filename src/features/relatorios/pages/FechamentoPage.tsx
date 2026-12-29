import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Download } from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmModal from "@/components/ui/ConfirmModal";
import OutdatedNotice from "@/features/relatorios/components/OutdatedNotice";
import ReportContent from "@/features/relatorios/components/ReportContent";
import {
    getClosingErrorMessage,
    getExportErrorMessage,
    reportService,
    type Closing,
} from "@/features/relatorios/services/report.service";
import { saveFile } from "@/features/relatorios/utils/download";
import { currentReportMonth, isReportMonth, monthLabel } from "@/features/relatorios/utils/month";

const formatDate = (value: string) =>
    new Date(value).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });

export default function FechamentoPage() {
    const { month = "" } = useParams();
    // `closing: null` é mês sem fechamento; `undefined`, ainda carregando.
    const [closing, setClosing] = useState<Closing | null | undefined>(undefined);
    const [hasError, setHasError] = useState(false);
    const [isBusy, setIsBusy] = useState(false);
    const [isConfirming, setIsConfirming] = useState(false);
    const [actionError, setActionError] = useState<string | null>(null);
    const latestRequest = useRef(0);
    const isValid = isReportMonth(month);
    const isCurrent = month === currentReportMonth();

    const load = useCallback(async (target: string) => {
        const request = ++latestRequest.current;
        setHasError(false);
        setClosing(undefined);
        setActionError(null);
        if (!isReportMonth(target)) return;
        try {
            const result = await reportService.closing(target);
            if (request === latestRequest.current) setClosing(result);
        } catch {
            if (request === latestRequest.current) setHasError(true);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load(month);
    }, [load, month]);

    const generate = async () => {
        setIsBusy(true);
        setActionError(null);
        try {
            setClosing(await reportService.generateClosing(month));
        } catch (error) {
            setActionError(getClosingErrorMessage(error));
        } finally {
            setIsBusy(false);
            setIsConfirming(false);
        }
    };

    const download = async () => {
        setIsBusy(true);
        setActionError(null);
        try {
            const file = await reportService.export(month);
            saveFile(file.content, file.filename);
        } catch (error) {
            setActionError(await getExportErrorMessage(error));
        } finally {
            setIsBusy(false);
        }
    };

    const message = (text: string) => (
        <Card>
            <p role="status" className="text-sm text-(--color-muted)">
                {text}
            </p>
        </Card>
    );

    const renderContent = () => {
        if (!isValid) return message("Mês inválido.");
        if (hasError) {
            return (
                <Card className="flex flex-col items-start gap-3">
                    <p role="alert" className="text-sm text-(--color-muted)">
                        Não foi possível carregar o fechamento.
                    </p>
                    <Button type="button" variant="secondary" onClick={() => void load(month)}>
                        Tentar novamente
                    </Button>
                </Card>
            );
        }
        if (closing === undefined) return message("Carregando o fechamento...");
        if (closing === null) {
            if (isCurrent) {
                return message("O mês ainda está em andamento. O fechamento é criado a partir do dia 5 do mês seguinte.");
            }
            return (
                <Card className="flex flex-col items-start gap-3">
                    <p className="text-sm text-(--color-muted)">Este mês ainda não tem fechamento.</p>
                    <Button type="button" onClick={() => void generate()} disabled={isBusy}>
                        {isBusy ? "Gerando..." : "Gerar fechamento"}
                    </Button>
                </Card>
            );
        }
        return (
            <>
                <p className="text-sm text-(--color-muted)">
                    Gerado em {formatDate(closing.generatedAt)}
                    {closing.revisedAt && ` · revisado em ${formatDate(closing.revisedAt)}`}
                </p>
                {closing.outdated && closing.currentTotals && (
                    <OutdatedNotice saved={closing} current={closing.currentTotals}>
                        <Button type="button" onClick={() => setIsConfirming(true)} disabled={isBusy}>
                            Atualizar fechamento
                        </Button>
                        <Button type="button" variant="secondary" onClick={() => void download()} disabled={isBusy}>
                            <Download size={16} aria-hidden="true" />
                            Baixar planilha
                        </Button>
                    </OutdatedNotice>
                )}
                <ReportContent report={{ ...closing, status: "CLOSED", hasData: true }} />
            </>
        );
    };

    return (
        <>
            <Link to="/relatorio/fechamentos" className="self-start text-sm font-medium text-(--color-primary) underline">
                Voltar aos fechamentos
            </Link>
            {isValid && (
                <h2 className="text-xl font-medium text-(--color-dark) first-letter:uppercase">{monthLabel(month)}</h2>
            )}
            {actionError && (
                <p role="alert" className="text-sm text-(--color-danger-text)">
                    {actionError}
                </p>
            )}
            {renderContent()}
            <ConfirmModal
                isOpen={isConfirming}
                title="Atualizar o fechamento?"
                description="Os valores salvos deste mês serão substituídos pelos atuais."
                confirmLabel="Atualizar"
                confirmingLabel="Atualizando..."
                isConfirming={isBusy}
                onConfirm={() => void generate()}
                onCancel={() => setIsConfirming(false)}
            />
        </>
    );
}
