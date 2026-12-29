import { analysisService, type ExplainedAnalysis } from "@/features/investimentos/services/analysis.service";
import { getExplanationError, type ExplanationError } from "@/features/investimentos/utils/explanation";

export interface ExplanationState {
    userId: string | null;
    isLoading: boolean;
    result: ExplainedAnalysis | null;
    error: ExplanationError | null;
}

const EMPTY: ExplanationState = { userId: null, isLoading: false, result: null, error: null };

/**
 * Fica fora do componente para sobreviver à troca de aba, inclusive com o pedido em
 * andamento: cada pedido gasta o limite diário. Some ao recarregar a página.
 */
let state = EMPTY;
const listeners = new Set<() => void>();

function publish(next: ExplanationState) {
    state = next;
    listeners.forEach((listener) => listener());
}

export const explanationStore = {
    subscribe(listener: () => void): () => void {
        listeners.add(listener);
        return () => listeners.delete(listener);
    },

    /** O que foi pedido por outra conta não aparece. */
    get(userId: string): ExplanationState {
        return state.userId === userId ? state : EMPTY;
    },

    async request(userId: string): Promise<void> {
        const current = explanationStore.get(userId);
        if (current.isLoading) return;

        const pending = { userId, isLoading: true, result: current.result, error: null };
        publish(pending);
        try {
            const result = await analysisService.explain();
            if (state === pending) publish({ ...pending, isLoading: false, result });
        } catch (error) {
            if (state === pending) publish({ ...pending, isLoading: false, error: getExplanationError(error) });
        }
    },
};
