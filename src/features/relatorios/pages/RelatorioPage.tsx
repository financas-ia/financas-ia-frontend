import { useCallback, useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import ReportContent from "@/features/relatorios/components/ReportContent";
import {
    getExportErrorMessage,
    reportService,
    type MonthlyReport,
} from "@/features/relatorios/services/report.service";
import { saveFile } from "@/features/relatorios/utils/download";
import { currentReportMonth, FIRST_REPORT_MONTH, isReportMonth } from "@/features/relatorios/utils/month";

export default function RelatorioPage() {
    const [month, setMonth] = useState(() => currentReportMonth());
    const [report, setReport] = useState<MonthlyReport | null>(null);
    const [hasError, setHasError] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const [exportError, setExportError] = useState<{ month: string; message: string } | null>(null);
    // Só a resposta do pedido mais recente vale, para o mês exibido não trocar sozinho.
    const latestRequest = useRef(0);
    const isValid = isReportMonth(month);
    // O relatório do mês anterior nunca aparece sob o mês recém-escolhido.
    const current = report?.month === month ? report : null;

    const load = useCallback(async (target: string) => {
        const request = ++latestRequest.current;
        setHasError(false);
        setReport(null);
        setExportError(null);
        if (!isReportMonth(target)) return;
        try {
            const result = await reportService.get(target);
            if (request === latestRequest.current) setReport(result);
        } catch {
            if (request === latestRequest.current) setHasError(true);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load(month);
    }, [load, month]);

    const download = async () => {
        setIsExporting(true);
        setExportError(null);
        try {
            const file = await reportService.export(month);
            saveFile(file.content, file.filename);
        } catch (error) {
            setExportError({ month, message: await getExportErrorMessage(error) });
        } finally {
            setIsExporting(false);
        }
    };

    const renderContent = () => {
        if (!isValid) return null;
        if (hasError) {
            return (
                <Card className="flex flex-col items-start gap-3">
                    <p role="alert" className="text-sm text-(--color-muted)">
                        Não foi possível carregar o relatório.
                    </p>
                    <Button type="button" variant="secondary" onClick={() => void load(month)}>
                        Tentar novamente
                    </Button>
                </Card>
            );
        }
        if (!current) {
            return (
                <Card>
                    <p role="status" className="text-sm text-(--color-muted)">
                        Carregando o relatório...
                    </p>
                </Card>
            );
        }
        if (!current.hasData) {
            return (
                <Card className="flex flex-col gap-2">
                    <h2 className="text-lg font-medium text-(--color-dark)">Nenhum lançamento neste mês</h2>
                    <p className="text-sm text-(--color-muted)">Escolha outro mês para ver gastos e ganhos.</p>
                </Card>
            );
        }
        return <ReportContent report={current} />;
    };

    return (
        <div className="flex flex-col gap-6 p-4 md:p-8 max-w-4xl mx-auto w-full">
            <h1 className="text-2xl font-medium text-(--color-dark)">Relatório mensal</h1>
            <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <Input
                        name="reportMonth"
                        label="Mês"
                        type="month"
                        min={FIRST_REPORT_MONTH}
                        max={currentReportMonth()}
                        value={month}
                        onChange={(e) => setMonth(e.target.value)}
                        wrapperClassName="flex flex-col gap-[5px] w-full max-w-[220px]"
                    />
                    <Button
                        type="button"
                        onClick={() => void download()}
                        disabled={!current?.hasData || isExporting}
                        className="md:!h-[40px]"
                    >
                        <Download size={16} aria-hidden="true" />
                        {isExporting ? "Baixando..." : "Baixar planilha"}
                    </Button>
                </div>
                {!isValid && (
                    <p role="alert" className="text-sm text-(--color-danger-text)">
                        Escolha um mês entre 01/2000 e o mês atual.
                    </p>
                )}
                {exportError?.month === month && (
                    <p role="alert" className="text-sm text-(--color-danger-text)">
                        {exportError.message}
                    </p>
                )}
                {current?.status === "PARTIAL" && (
                    <p className="text-sm text-(--color-warning-text)">
                        Mês em andamento: os valores ainda podem mudar.
                    </p>
                )}
            </div>
            {renderContent()}
        </div>
    );
}
