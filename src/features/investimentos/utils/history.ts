import type { AssetHistory, HistoryPoint } from "@/features/investimentos/services/market.service";

export const POLL_MS = 3000;
export const MAX_POLLS = 5;

export type HistoryState =
    | { phase: "searching" }
    | { phase: "ready"; points: HistoryPoint[] }
    /** `canRetry`: vale oferecer nova tentativa. */
    | { phase: "unavailable"; canRetry: boolean };

/**
 * Consulta o histórico e, enquanto o servidor estiver buscando, repete a cada 3 s,
 * no máximo 5 vezes. Devolve a função que interrompe as consultas.
 */
export function pollHistory(fetchHistory: () => Promise<AssetHistory>, onState: (state: HistoryState) => void) {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const ask = (polls: number) => {
        fetchHistory().then(
            (history) => {
                if (stopped) return;
                if (history.status === "READY" && history.points.length > 0) {
                    onState({ phase: "ready", points: history.points });
                } else if (history.status !== "PENDING") {
                    onState({ phase: "unavailable", canRetry: false });
                } else if (polls < MAX_POLLS) {
                    onState({ phase: "searching" });
                    timer = setTimeout(() => ask(polls + 1), POLL_MS);
                } else {
                    onState({ phase: "unavailable", canRetry: true });
                }
            },
            () => {
                if (!stopped) onState({ phase: "unavailable", canRetry: true });
            },
        );
    };
    ask(0);

    return () => {
        stopped = true;
        clearTimeout(timer);
    };
}

/** Menor, maior e último fechamento do período. A lista não pode ser vazia. */
export function summarize(points: HistoryPoint[]) {
    const closes = points.map((point) => point.close);
    return { min: Math.min(...closes), max: Math.max(...closes), last: closes[closes.length - 1]! };
}
