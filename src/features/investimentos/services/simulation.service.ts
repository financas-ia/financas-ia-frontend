import { api } from "@/services/api";
import type { AssetClass } from "@/features/investimentos/utils/simulation";

/** Só o que o simulador usa do retrato da carteira. */
export interface CurrentAllocation {
    total: number;
    classes: { code: string; percent: number }[];
}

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
    currentAllocation: async (): Promise<CurrentAllocation> =>
        (await api.get<CurrentAllocation>("/investments/analysis")).data,

    simulate: async (targets: { assetClass: AssetClass; percent: number }[], totalAmount?: number): Promise<Simulation> =>
        (await api.post<Simulation>("/investments/simulation", { targets, totalAmount })).data,
};
