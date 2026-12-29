import { describe, expect, it } from "vitest";
import { balanceView } from "@/features/orcamentos/utils/accountCard";

describe("balanceView", () => {
    it("diz que a fatura negativa é crédito, sem o sinal", () => {
        expect(balanceView({ type: "CREDIT", balance: -20 })).toEqual({ label: "Crédito na fatura", value: 20 });
        expect(balanceView({ type: "CREDIT", balance: -20, active: false }).label).toBe("Último crédito na fatura");
    });

    it("mantém o sinal de uma conta bancária", () => {
        expect(balanceView({ type: "BANK", balance: -20 })).toEqual({ label: "Saldo", value: -20 });
    });

    it("chama o valor a pagar de fatura atual", () => {
        expect(balanceView({ type: "CREDIT", balance: 20 })).toEqual({ label: "Fatura atual", value: 20 });
    });
});
