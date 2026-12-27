import axios from "axios";
import type { Connection } from "@/features/bancos/services/connections.service";

interface ConnectionState {
    label: string;
    variant: "success" | "danger" | "default";
    canSync: boolean;
    canDisconnect: boolean;
    /** O banco exige que a pessoa entre de novo. */
    needsAccess: boolean;
}

const LABELS: Record<string, [string, ConnectionState["variant"]]> = {
    UPDATED: ["Atualizada", "success"],
    UPDATING: ["Atualizando", "default"],
    MERGING: ["Atualizando", "default"],
    WAITING_USER_INPUT: ["Aguardando sua ação", "danger"],
    WAITING_USER_ACTION: ["Aguardando sua ação", "danger"],
    LOGIN_ERROR: ["Falha no login", "danger"],
    OUTDATED: ["Desatualizada", "danger"],
    ERROR: ["Erro na sincronização", "danger"],
    DISCONNECT_PENDING: ["Desconexão em andamento", "default"],
    DISCONNECTED: ["Desconectada", "default"],
};

const NEEDS_ACCESS = ["WAITING_USER_INPUT", "WAITING_USER_ACTION", "LOGIN_ERROR", "OUTDATED"];

export function describeConnection({ status }: Pick<Connection, "status">): ConnectionState {
    const [label, variant] = LABELS[status ?? ""] ?? ["Situação desconhecida", "default"];
    const isDisconnected = status === "DISCONNECTED";
    return {
        label,
        variant,
        canSync: !isDisconnected && status !== "DISCONNECT_PENDING",
        canDisconnect: !isDisconnected,
        needsAccess: NEEDS_ACCESS.includes(status ?? ""),
    };
}

export function getSyncErrorMessage(error: unknown): string {
    const response = axios.isAxiosError(error) ? error.response : undefined;
    if (response?.status === 429) {
        const seconds = Number(response.headers?.["retry-after"]);
        if (!Number.isFinite(seconds) || seconds <= 0) return "Sincronização recente. Aguarde um pouco.";
        const minutes = Math.ceil(seconds / 60);
        return `Sincronização recente. Tente novamente em ${minutes} ${minutes === 1 ? "minuto" : "minutos"}.`;
    }
    if (response?.status === 409) return "Esta conexão foi desconectada e não pode ser sincronizada.";
    return "Não foi possível sincronizar. Tente novamente.";
}

export function getReconnectErrorMessage(error: unknown): string {
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;
    if (status === 409) return "Esta conexão foi desconectada. Conecte o banco novamente.";
    if (status === 404) return "Esta conexão não foi encontrada.";
    return "Não foi possível iniciar a reconexão. Tente novamente.";
}

export function getDisconnectErrorMessage(error: unknown): string {
    if (axios.isAxiosError(error) && error.response?.status === 502) {
        return "O serviço de conexão bancária não respondeu. Nada foi alterado.";
    }
    return "Não foi possível desconectar. Tente novamente.";
}

export function formatLastSync(lastSyncedAt: string | null): string {
    if (!lastSyncedAt) return "Ainda não sincronizada";
    const when = new Date(lastSyncedAt).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
    return `Sincronizada em ${when}`;
}
