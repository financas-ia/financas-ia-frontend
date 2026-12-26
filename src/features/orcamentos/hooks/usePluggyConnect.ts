import { useCallback, useState } from "react";
import { toast } from "react-toastify";
import { notifyError } from "@/lib/notify";
import type { PluggyConnectProps } from "react-pluggy-connect";
import { pluggyService } from "@/features/orcamentos/services/pluggy.service";

type OnSuccessData = Parameters<NonNullable<PluggyConnectProps["onSuccess"]>>[0];
type OnErrorData = Parameters<NonNullable<PluggyConnectProps["onError"]>>[0];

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
            try {
                await pluggyService.saveItem(data.item.id);
                toast.success("Conta conectada com sucesso!");
                onConnected();
            } catch {
                notifyError("A conta foi conectada, mas não foi possível salvá-la. Tente novamente.");
            } finally {
                closeWidget();
            }
        },
        [closeWidget, onConnected]
    );

    const handleError = useCallback(
        (error: OnErrorData) => {
            notifyError(error.message || "Não foi possível conectar sua conta. Tente novamente.");
            closeWidget();
        },
        [closeWidget]
    );

    return {
        connectToken,
        isFetchingToken,
        startConnect,
        handleSuccess,
        handleError,
        handleClose: closeWidget,
    };
}
