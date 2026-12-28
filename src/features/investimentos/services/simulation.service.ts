import { api } from "@/services/api";
import { analysisService, type Analysis } from "@/features/investimentos/services/analysis.service";
import type { AssetClass } from "@/features/investimentos/utils/simulation";

/** Só o que o simulador usa do retrato da carteira. */
export type CurrentAllocation = Pick<Analysis, "total" | "classes">;

export interface Simulation {
    currentTotal: number;
    simulatedTotal: number;
    classes: {
        assetClass: AssetClass;
        label: string;
        currentAmount: number;
        currentPercent: number;
        simulatedAmount: number;
        simulatedPercent: number;
        /** Simulado menos atual; é só a conta, não uma orientação. */
        difference: number;
    }[];
    disclaimer: string;
}

export const simulationService = {
    currentAllocation: (): Promise<CurrentAllocation> => analysisService.get(),

    simulate: async (targets: { assetClass: AssetClass; percent: number }[], totalAmount?: number): Promise<Simulation> =>
        (await api.post<Simulation>("/investments/simulation", { targets, totalAmount })).data,
};
