import { afterEach, describe, expect, it, vi } from "vitest";
import { saveFile } from "@/features/relatorios/utils/download";

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe("saveFile", () => {
    it("baixa com o nome informado e libera a URL depois", () => {
        vi.useFakeTimers();
        const link = { href: "", download: "", click: vi.fn(), remove: vi.fn() };
        vi.stubGlobal("document", { createElement: () => link, body: { appendChild: vi.fn() } });
        vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:planilha");
        const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});

        saveFile(new Blob(["a;b"]), "gastos.csv");

        expect(link).toMatchObject({ href: "blob:planilha", download: "gastos.csv" });
        expect(link.click).toHaveBeenCalledOnce();
        expect(revoke).not.toHaveBeenCalled();
        vi.runAllTimers();
        expect(revoke).toHaveBeenCalledWith("blob:planilha");
    });
});
