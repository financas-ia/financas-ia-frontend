import { AxiosError, type AxiosResponse } from "axios";
import { describe, expect, it } from "vitest";
import { getLoginErrorMessage } from "@/lib/apiError";
import { pageItems } from "@/lib/pagination";
import { getPhotoError } from "@/lib/validators";

const failure = (status: number) =>
    new AxiosError("erro", undefined, undefined, undefined, { status, data: {}, headers: {} } as AxiosResponse);

describe("pageItems", () => {
    it("resume muitas páginas e mantém poucas completas", () => {
        expect(pageItems(1, 3)).toEqual([1, 2, 3]);
        expect(pageItems(10, 20)).toEqual([1, null, 9, 10, 11, null, 20]);
        expect(pageItems(4, 20)).toEqual([1, 2, 3, 4, 5, null, 20]);
    });
});

describe("getPhotoError", () => {
    it("aceita JPEG, PNG e WebP de até 5 MB", () => {
        expect(getPhotoError({ type: "image/webp", size: 1024 })).toBeNull();
        expect(getPhotoError({ type: "image/gif", size: 1024 })).toContain("JPEG, PNG ou WebP");
        expect(getPhotoError({ type: "image/png", size: 6 * 1024 * 1024 })).toContain("5 MB");
    });
});

describe("getLoginErrorMessage", () => {
    it("não culpa a senha quando o servidor falha", () => {
        expect(getLoginErrorMessage(failure(503))).toContain("indisponível");
        expect(getLoginErrorMessage(new AxiosError("sem resposta"))).toContain("indisponível");
        expect(getLoginErrorMessage(failure(401))).toBe("E-mail ou senha incorretos");
    });
});
