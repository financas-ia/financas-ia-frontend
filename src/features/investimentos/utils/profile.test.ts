import { describe, expect, it } from "vitest";
import { missingCount, toAnswers, toDraft, type Draft } from "@/features/investimentos/utils/profile";

const COMPLETE: Draft = {
    objective: "INCOME",
    horizon: "MEDIUM",
    lossReaction: "HOLD",
    experience: "SOME",
    capacity: "LOW",
    emergencyReserve: "false",
};

describe("questionário de perfil", () => {
    it("só monta o envio com as seis respostas", () => {
        expect(missingCount({})).toBe(6);
        expect(toAnswers({ ...COMPLETE, capacity: undefined })).toBeNull();
    });

    it("envia a reserva como booleano e volta a preencher as respostas", () => {
        const answers = toAnswers(COMPLETE);
        expect(answers?.emergencyReserve).toBe(false);
        expect(toDraft(answers!)).toEqual(COMPLETE);
    });
});
