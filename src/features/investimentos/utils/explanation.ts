import { isAxiosError } from "axios";
import type { Analysis, ExplainedAnalysis } from "@/features/investimentos/services/analysis.service";

export type ExplanationFailure = "empty" | "limit" | "unavailable";

export interface ExplanationError {
    kind: ExplanationFailure;
    message: string;
}

/** A espera do limite diário pode ser de horas, por isso não fica em minutos. */
function formatWait(seconds: number): string {
    if (!(seconds > 0)) return "mais tarde";
    const minutes = Math.ceil(seconds / 60);
    if (minutes < 60) return `em ${minutes} min`;
    const hours = Math.ceil(minutes / 60);
    return hours === 1 ? "em cerca de 1 hora" : `em cerca de ${hours} horas`;
}

export function getExplanationError(error: unknown): ExplanationError {
    const response = isAxiosError(error) ? error.response : undefined;
    if (response?.status === 409) {
        return { kind: "empty", message: "Não há investimentos na carteira para analisar." };
    }
    if (response?.status === 429) {
        const wait = formatWait(Number(response.headers?.["retry-after"]));
        return { kind: "limit", message: `Você atingiu o limite de análises. Tente novamente ${wait}.` };
    }
    return { kind: "unavailable", message: "Não foi possível gerar a explicação agora." };
}

/**
 * Texto de cada observação, ligado pelo `code`. Se o fato mudou desde o pedido (carteira
 * sincronizada no meio da sessão), o texto explicava outros números e fica de fora.
 */
export function matchExplanations(shown: Analysis, explained: ExplainedAnalysis): Map<string, string> {
    const factAt = (analysis: Analysis, code: string) => analysis.observations.find((o) => o.code === code)?.fact;
    return new Map(
        explained.explanations
            .filter(({ code }) => factAt(shown, code) !== undefined && factAt(shown, code) === factAt(explained.analysis, code))
            .map(({ code, text }) => [code, text]),
    );
}
