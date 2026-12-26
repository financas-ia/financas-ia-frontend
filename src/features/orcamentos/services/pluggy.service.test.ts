import { AxiosError } from "axios";
import { describe, expect, it } from "vitest";
import { isImportStillRunning } from "@/features/orcamentos/services/pluggy.service";

const failure = (code: string, status?: number) =>
    new AxiosError("x", code, undefined, undefined, status ? ({ status } as never) : undefined);

describe("isImportStillRunning", () => {
    it("trata como incerto quando o tempo estoura, sem afirmar que falhou", () => {
        expect(isImportStillRunning(failure("ECONNABORTED"))).toBe(true);
        expect(isImportStillRunning(failure("ERR_BAD_RESPONSE", 504))).toBe(true);
        expect(isImportStillRunning(failure("ERR_BAD_REQUEST", 400))).toBe(false);
        expect(isImportStillRunning(failure("ERR_NETWORK"))).toBe(false);
    });
});
