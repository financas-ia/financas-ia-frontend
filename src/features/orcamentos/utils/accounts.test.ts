import { describe, expect, it } from "vitest";
import type { AccountResponseDTO } from "@/features/orcamentos/types/account";
import { splitAccounts } from "@/features/orcamentos/utils/accounts";

const account = (id: string, active?: boolean) => ({ id, active }) as AccountResponseDTO;

describe("splitAccounts", () => {
    it("separa as inativas e mantém como ativa a conta sem o campo", () => {
        const { active, inactive } = splitAccounts([account("a", false), account("b", true), account("c")]);
        expect(active.map((item) => item.id)).toEqual(["b", "c"]);
        expect(inactive.map((item) => item.id)).toEqual(["a"]);
    });
});
