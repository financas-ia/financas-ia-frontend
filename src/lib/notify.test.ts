import { afterEach, describe, expect, it, vi } from "vitest";
import { toast } from "react-toastify";
import { notifyError } from "@/lib/notify";

describe("notifyError", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("anuncia o erro com role alert", () => {
        const error = vi.spyOn(toast, "error").mockReturnValue("id");

        notifyError("Falhou");

        expect(error).toHaveBeenCalledWith("Falhou", { role: "alert" });
    });

    it("preserva as demais opções da chamada", () => {
        const error = vi.spyOn(toast, "error").mockReturnValue("id");

        notifyError("Falhou", { autoClose: 8000 });

        expect(error).toHaveBeenCalledWith("Falhou", { role: "alert", autoClose: 8000 });
    });
});
