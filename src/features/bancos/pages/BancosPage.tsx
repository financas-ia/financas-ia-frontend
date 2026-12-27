import { useCallback, useEffect, useState } from "react";
import { Landmark } from "lucide-react";
import { toast } from "react-toastify";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmModal from "@/components/ui/ConfirmModal";
import ReconnectButton from "@/features/bancos/components/ReconnectButton";
import { connectionsService, type Connection } from "@/features/bancos/services/connections.service";
import {
    describeConnection,
    formatLastSync,
    getDisconnectErrorMessage,
    getSyncErrorMessage,
} from "@/features/bancos/utils/connection";
import ConnectAccountButton from "@/features/orcamentos/components/ConnectAccountButton";
import { isImportStillRunning } from "@/features/orcamentos/services/pluggy.service";
import { notifyError } from "@/lib/notify";

export default function BancosPage() {
    const [connections, setConnections] = useState<Connection[]>([]);
    const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
    const [syncingId, setSyncingId] = useState<string | null>(null);
    const [disconnecting, setDisconnecting] = useState<Connection | null>(null);
    const [isConfirming, setIsConfirming] = useState(false);

    const load = useCallback(async () => {
        try {
            setConnections(await connectionsService.list());
            setStatus("ready");
        } catch {
            setStatus("error");
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load();
    }, [load]);

    // Referência estável: o Modal refaz o foco sempre que `onClose` muda.
    const closeConfirm = useCallback(() => setDisconnecting(null), []);

    const sync = async (connection: Connection) => {
        setSyncingId(connection.id);
        try {
            await connectionsService.sync(connection.id);
            toast.success("Conexão sincronizada.");
        } catch (error) {
            if (isImportStillRunning(error)) {
                toast.info("A sincronização está demorando e pode continuar em andamento.");
            } else {
                notifyError(getSyncErrorMessage(error));
            }
        }
        await load();
        setSyncingId(null);
    };

    const disconnect = async () => {
        if (!disconnecting) return;
        setIsConfirming(true);
        try {
            await connectionsService.disconnect(disconnecting.id);
            toast.success("Banco desconectado. O histórico foi mantido.");
        } catch (error) {
            notifyError(getDisconnectErrorMessage(error));
        }
        setDisconnecting(null);
        await load();
        setIsConfirming(false);
    };

    const renderContent = () => {
        if (status === "loading") {
            return (
                <Card>
                    <p role="status" className="text-sm text-(--color-muted)">
                        Carregando conexões...
                    </p>
                </Card>
            );
        }
        if (status === "error") {
            return (
                <Card className="flex flex-col items-start gap-3">
                    <p role="alert" className="text-sm text-(--color-muted)">
                        Não foi possível carregar as conexões.
                    </p>
                    <Button type="button" variant="secondary" onClick={() => void load()}>
                        Tentar novamente
                    </Button>
                </Card>
            );
        }
        if (connections.length === 0) {
            return (
                <Card className="flex flex-col gap-2">
                    <h2 className="text-lg font-medium text-(--color-dark)">Nenhum banco conectado</h2>
                    <p className="text-sm text-(--color-muted)">
                        Conecte um banco para importar contas e lançamentos automaticamente.
                    </p>
                </Card>
            );
        }
        return (
            <ul className="flex flex-col gap-4">
                {connections.map((connection) => {
                    const state = describeConnection(connection);
                    const name = connection.institutionName ?? "Banco";
                    return (
                        <li key={connection.id}>
                            <Card className="flex flex-col gap-3">
                                <div className="flex items-start gap-3">
                                    {connection.institutionImageUrl ? (
                                        <img
                                            src={connection.institutionImageUrl}
                                            alt=""
                                            className="w-9 h-9 shrink-0 rounded-(--radius-md) object-contain"
                                        />
                                    ) : (
                                        <Landmark className="w-9 h-9 shrink-0 text-(--color-primary)" aria-hidden="true" />
                                    )}
                                    <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
                                        <h2 className="break-words font-medium text-(--color-dark)">{name}</h2>
                                        <span className="text-xs text-(--color-muted)">
                                            {formatLastSync(connection.lastSyncedAt)}
                                        </span>
                                        <Badge variant={state.variant}>{state.label}</Badge>
                                    </div>
                                </div>
                                {state.needsAccess && (
                                    <p className="text-sm text-(--color-muted)">
                                        Este banco pede um novo acesso. Reconecte para voltar a importar os lançamentos.
                                    </p>
                                )}
                                {state.canDisconnect && (
                                    <div className="flex flex-wrap justify-end gap-3">
                                        <Button
                                            type="button"
                                            variant="secondary"
                                            aria-label={`Desconectar ${name}`}
                                            onClick={() => setDisconnecting(connection)}
                                        >
                                            Desconectar
                                        </Button>
                                        {state.canSync && !state.needsAccess && (
                                            <Button
                                                type="button"
                                                aria-label={`Sincronizar ${name}`}
                                                disabled={syncingId !== null}
                                                onClick={() => void sync(connection)}
                                            >
                                                {syncingId === connection.id ? "Sincronizando..." : "Sincronizar"}
                                            </Button>
                                        )}
                                        {state.needsAccess && state.canSync && (
                                            <ReconnectButton
                                                connectionId={connection.id}
                                                bankName={name}
                                                onFinished={() => void load()}
                                            />
                                        )}
                                    </div>
                                )}
                            </Card>
                        </li>
                    );
                })}
            </ul>
        );
    };

    return (
        <div className="flex flex-col gap-6 p-4 md:p-8 max-w-2xl mx-auto w-full">
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-medium text-(--color-dark)">Bancos</h1>
                <p className="text-sm text-(--color-muted)">
                    Suas conexões bancárias. Sua senha do banco é digitada somente na janela da Pluggy.
                </p>
            </div>
            <div className="self-start">
                <ConnectAccountButton onConnected={load} />
            </div>
            {renderContent()}
            <ConfirmModal
                isOpen={disconnecting !== null}
                title="Desconectar banco?"
                description={`${disconnecting?.institutionName ?? "O banco"} deixará de ser sincronizado. O histórico de lançamentos é mantido.`}
                confirmLabel="Desconectar"
                confirmingLabel="Desconectando..."
                isConfirming={isConfirming}
                onConfirm={() => void disconnect()}
                onCancel={closeConfirm}
            />
        </div>
    );
}
