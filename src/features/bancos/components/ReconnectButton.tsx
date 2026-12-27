import { useState } from "react";
import { PluggyConnect, type PluggyConnectProps } from "react-pluggy-connect";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import { connectionsService, type ReconnectToken } from "@/features/bancos/services/connections.service";
import { getReconnectErrorMessage } from "@/features/bancos/utils/connection";
import { INCLUDE_SANDBOX } from "@/features/orcamentos/hooks/usePluggyConnect";
import { isImportStillRunning, pluggyService } from "@/features/orcamentos/services/pluggy.service";
import { notifyError } from "@/lib/notify";
import { getCurrentTheme } from "@/lib/theme";

type OnSuccessData = Parameters<NonNullable<PluggyConnectProps["onSuccess"]>>[0];
type OnErrorData = Parameters<NonNullable<PluggyConnectProps["onError"]>>[0];

interface ReconnectButtonProps {
    connectionId: string;
    bankName: string;
    /** Chamado ao terminar, com ou sem sucesso, para recarregar a listagem. */
    onFinished: () => void;
}

/** Reabre a janela da Pluggy sobre a conexão existente, para a pessoa entrar no banco de novo. */
export default function ReconnectButton({ connectionId, bankName, onFinished }: ReconnectButtonProps) {
    const [session, setSession] = useState<ReconnectToken | null>(null);
    const [step, setStep] = useState<"idle" | "opening" | "importing">("idle");

    const open = async () => {
        setStep("opening");
        try {
            setSession(await connectionsService.reconnect(connectionId));
        } catch (error) {
            notifyError(getReconnectErrorMessage(error));
            onFinished();
        }
        setStep("idle");
    };

    const close = () => setSession(null);

    const handleSuccess = async (data: OnSuccessData) => {
        close();
        setStep("importing");
        try {
            // Salvar de novo o mesmo item atualiza a situação e importa os lançamentos.
            await pluggyService.saveItem(data.item.id);
            toast.success("Banco reconectado.");
        } catch (error) {
            if (isImportStillRunning(error)) {
                toast.info("A importação está demorando e pode continuar em andamento.");
            } else {
                notifyError("O acesso foi renovado, mas não foi possível atualizar os dados. Sincronize em instantes.");
            }
        }
        setStep("idle");
        onFinished();
    };

    // Com `code`, a janela não consegue nem iniciar; sem ele, ela continua aberta.
    const handleError = (error: OnErrorData) => {
        notifyError(error.message || "Não foi possível reconectar. Tente novamente.");
        if (error.code) close();
    };

    const handleLoadError = () => {
        notifyError("Não foi possível abrir a conexão com seu banco. Tente novamente.");
        close();
    };

    return (
        <>
            <Button type="button" aria-label={`Reconectar ${bankName}`} disabled={step !== "idle"} onClick={() => void open()}>
                {step === "importing" ? "Importando..." : step === "opening" ? "Abrindo..." : "Reconectar"}
            </Button>
            {session && (
                <PluggyConnect
                    connectToken={session.accessToken}
                    updateItem={session.pluggyItemId}
                    includeSandbox={INCLUDE_SANDBOX}
                    theme={getCurrentTheme()}
                    onSuccess={(data) => void handleSuccess(data)}
                    onError={handleError}
                    onLoadError={handleLoadError}
                    onClose={close}
                />
            )}
        </>
    );
}
