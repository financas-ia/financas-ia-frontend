import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AssetHistory } from "@/features/investimentos/services/market.service";
import { MAX_POLLS, POLL_MS, pollHistory, summarize, type HistoryState } from "@/features/investimentos/utils/history";

const history = (status: AssetHistory["status"], closes: number[] = []): AssetHistory => ({
    code: "MXRF11",
    status,
    points: closes.map((close, i) => ({ date: `2026-12-0${i + 1}`, close })),
    fetchedAt: null,
    source: "brapi.dev",
});

describe("histórico do ativo", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it("para de consultar depois do limite e oferece nova tentativa", async () => {
        const fetch = vi.fn().mockResolvedValue(history("PENDING"));
        const states: HistoryState[] = [];
        pollHistory(fetch, (state) => states.push(state));
        await vi.advanceTimersByTimeAsync(POLL_MS * 20);
        expect(fetch).toHaveBeenCalledTimes(MAX_POLLS + 1);
        expect(states.at(-1)).toEqual({ phase: "unavailable", canRetry: true });
    });

    it("interrompe as consultas ao sair da tela", async () => {
        const fetch = vi.fn().mockResolvedValue(history("PENDING"));
        const stop = pollHistory(fetch, () => {});
        await vi.advanceTimersByTimeAsync(0);
        stop();
        await vi.advanceTimersByTimeAsync(POLL_MS * 20);
        expect(fetch).toHaveBeenCalledTimes(1);
    });

    it("entrega os pontos quando ficam prontos", async () => {
        const fetch = vi.fn().mockResolvedValueOnce(history("PENDING")).mockResolvedValue(history("READY", [9, 8, 10]));
        const states: HistoryState[] = [];
        pollHistory(fetch, (state) => states.push(state));
        await vi.advanceTimersByTimeAsync(POLL_MS);
        expect(states.at(-1)?.phase).toBe("ready");
        expect(summarize(history("READY", [9, 8, 10, 8.5]).points)).toEqual({ min: 8, max: 10, last: 8.5 });
    });
});
