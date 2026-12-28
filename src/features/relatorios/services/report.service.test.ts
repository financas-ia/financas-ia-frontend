import { AxiosError, type AxiosResponse } from "axios";
import { afterEach, describe, expect, it, vi } from "vitest";
import { api } from "@/services/api";
import { getExportErrorMessage, reportService } from "@/features/relatorios/services/report.service";

afterEach(() => vi.restoreAllMocks());

const FALLBACK = "Não foi possível baixar a planilha. Tente novamente.";

function httpError(status: number, data: unknown) {
    return new AxiosError("erro", undefined, undefined, undefined, { status, data } as AxiosResponse);
}

describe("reportService", () => {
    it("pede o resumo do mês escolhido", async () => {
        const get = vi.spyOn(api, "get").mockResolvedValue({ data: { month: "2026-11" } });

        await expect(reportService.get("2026-11")).resolves.toEqual({ month: "2026-11" });
        expect(get).toHaveBeenCalledWith("/reports/expenses", { params: { month: "2026-11" } });
    });

    it("baixa a planilha como blob, com o nome enviado pelo servidor", async () => {
        const content = new Blob(["a;b"]);
        const get = vi.spyOn(api, "get").mockResolvedValue({
            data: content,
            headers: { "content-disposition": 'attachment; filename="do-servidor.csv"' },
        });

        await expect(reportService.export("2026-11")).resolves.toEqual({ content, filename: "do-servidor.csv" });
        expect(get).toHaveBeenCalledWith("/reports/expenses/export", {
            params: { month: "2026-11" },
            responseType: "blob",
        });
    });

    it("monta o nome quando o cabeçalho não chega", async () => {
        vi.spyOn(api, "get").mockResolvedValue({ data: new Blob(), headers: {} });

        const file = await reportService.export("2026-11");

        expect(file.filename).toBe("gastos-e-ganhos-2026-11.csv");
    });
});

describe("getExportErrorMessage", () => {
    it("lê a mensagem do 400 que chega como blob", async () => {
        const body = new Blob([JSON.stringify({ message: "O mês tem mais de 10000 lançamentos" })]);

        await expect(getExportErrorMessage(httpError(400, body))).resolves.toBe(
            "O mês tem mais de 10000 lançamentos",
        );
    });

    it("usa a mensagem genérica nos demais casos", async () => {
        const body = new Blob([JSON.stringify({ message: "Internal error" })]);

        await expect(getExportErrorMessage(httpError(500, body))).resolves.toBe(FALLBACK);
        await expect(getExportErrorMessage(httpError(400, new Blob(["<html>"])))).resolves.toBe(FALLBACK);
        await expect(getExportErrorMessage(new Error("sem rede"))).resolves.toBe(FALLBACK);
    });
});
