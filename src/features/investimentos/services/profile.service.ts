import axios from "axios";
import { api } from "@/services/api";

export interface ProfileAnswers {
    objective: "PRESERVE_CAPITAL" | "INCOME" | "GROWTH";
    horizon: "SHORT" | "MEDIUM" | "LONG";
    lossReaction: "SELL" | "HOLD" | "BUY_MORE";
    experience: "NONE" | "SOME" | "EXPERIENCED";
    capacity: "LOW" | "MEDIUM" | "HIGH";
    emergencyReserve: boolean;
}

export interface InvestorProfile {
    profile: "CONSERVATIVE" | "MODERATE" | "AGGRESSIVE";
    /** `yyyy-MM-dd`. */
    validUntil: string;
    expired: boolean;
    answers: ProfileAnswers;
    createdAt: string;
}

export const profileService = {
    /** `null` quando o questionário ainda não foi respondido (404). */
    get: async (): Promise<InvestorProfile | null> => {
        try {
            return (await api.get<InvestorProfile>("/investments/profile")).data;
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 404) return null;
            throw error;
        }
    },

    save: async (answers: ProfileAnswers): Promise<InvestorProfile> =>
        (await api.put<InvestorProfile>("/investments/profile", answers)).data,
};
