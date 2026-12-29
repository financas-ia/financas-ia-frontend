import { describe, expect, it } from "vitest";
import { addMonths } from "@/lib/months";

describe("addMonths", () => {
    it("atravessa o ano nos dois sentidos", () => {
        expect(addMonths("2026-12", 1)).toBe("2027-01");
        expect(addMonths("2027-01", -1)).toBe("2026-12");
    });
});
