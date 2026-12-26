import { describe, expect, it } from "vitest";
import { PASSWORD_CRITERIA, isValidPassword, passwordScore } from "@/lib/validators";

const unmet = (password: string) => PASSWORD_CRITERIA.filter((c) => !c.test(password)).map((c) => c.id);

describe("critérios de senha", () => {
    it("aponta o que falta e concorda com a validação", () => {
        expect(unmet("abcdefg1!")).toEqual(["uppercase"]);
        expect(unmet("Senhação1")).toEqual(["characters"]);
        expect(unmet("Minha Senha1")).toEqual(["characters"]);
        for (const password of ["", "abc", "Abcdefg1", "abcdefg1!", "Senhação1", "A1a".repeat(25)]) {
            expect(isValidPassword(password)).toBe(unmet(password).length === 0);
        }
    });

    it("nunca classifica como boa uma senha recusada", () => {
        expect(passwordScore("abcdefg1!")).toBeLessThanOrEqual(2);
        expect(passwordScore("Senhação1")).toBeLessThanOrEqual(2);
        expect(passwordScore("Abcdefg1")).toBe(3);
        expect(passwordScore("Abcdefg1!")).toBe(4);
    });
});
