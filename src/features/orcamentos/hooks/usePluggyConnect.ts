import { useCallback, useState, useSyncExternalStore } from "react";
import { toast } from "react-toastify";
import { notifyError } from "@/lib/notify";
import type { PluggyConnectProps } from "react-pluggy-connect";
import { isImportStillRunning, pluggyService } from "@/features/orcamentos/services/pluggy.service";

type OnSuccessData = Parameters<NonNullable<PluggyConnectProps["onSuccess"]>>[0];
type OnErrorData = Parameters<NonNullable<PluggyConnectProps["onError"]>>[0];

// Fica fora do componente: a importação continua mesmo que a pessoa troque de tela.
let importing = false;
const listeners = new Set<() => void>();

function setImporting(value: boolean) {
    importing = value;
    listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

/**
 * Orquestra o fluxo de conexão de uma nova conta via Pluggy Connect: busca o
 * `connectToken` no backend, controla a exibição do widget e persiste o item
 * criado (`POST /pluggy/save-item`) quando o usuário conclui a conexão.
 *
 * O componente de apresentação só precisa renderizar o `PluggyConnect`
 * enquanto `connectToken` existir, repassando os handlers abaixo.
 */
export function usePluggyConnect(onConnected: () => void) {
    const [connectToken, setConnectToken] = useState<string | null>(null);
    const [isFetchingToken, setIsFetchingToken] = useState(false);
    const isImporting = useSyncExternalStore(subscribe, () => importing);

    const startConnect = useCallback(async () => {
        setIsFetchingToken(true);
        try {
            const token = await pluggyService.getConnectToken();
            setConnectToken(token);
        } catch {
            notifyError("Não foi possível iniciar a conexão com seu banco. Tente novamente.");
        } finally {
            setIsFetchingToken(false);
        }
    }, []);

    const closeWidget = useCallback(() => {
        setConnectToken(null);
    }, []);

    const handleSuccess = useCallback(
        async (data: OnSuccessData) => {
            closeWidget();
            setImporting(true);
            const progress = toast.loading("Importando suas contas e lançamentos...");
            try {
                await pluggyService.saveItem(data.item.id);
                toast.success("Conta conectada com sucesso!");
                onConnected();
            } catch (error) {
                if (isImportStillRunning(error)) {
                    toast.info("A importação está demorando e pode continuar em andamento. Confira suas contas em instantes.");
                    onConnected();
                } else {
                    notifyError("A conta foi conectada, mas não foi possível salvá-la. Tente novamente.");
                }
            } finally {
                toast.dismiss(progress);
                setImporting(false);
            }
        },
        [closeWidget, onConnected]
    );

    // Numa falha de conexão o widget continua aberto e permite tentar de novo;
    // `code` só vem quando ele não consegue nem iniciar, e aí é fechado.
    const handleError = useCallback(
        (error: OnErrorData) => {
            notifyError(error.message || "Não foi possível conectar sua conta. Tente novamente.");
            if (error.code) closeWidget();
        },
        [closeWidget]
    );

    /** O widget nem chegou a abrir. */
    const handleLoadError = useCallback(() => {
        notifyError("Não foi possível abrir a conexão com seu banco. Tente novamente.");
        closeWidget();
    }, [closeWidget]);

    return {
        connectToken,
        isFetchingToken,
        isImporting,
        startConnect,
        handleSuccess,
        handleError,
        handleLoadError,
        handleClose: closeWidget,
    };
}
