import { AxiosError, type AxiosResponse } from "axios";
import { afterEach, describe, expect, it, vi } from "vitest";
import { profileService } from "@/features/investimentos/services/profile.service";
import { api } from "@/services/api";

const failure = (status: number) =>
    new AxiosError("erro", undefined, undefined, undefined, { status } as AxiosResponse);

describe("profileService.get", () => {
    afterEach(() => vi.restoreAllMocks());

    it("trata o 404 como questionário não respondido", async () => {
        vi.spyOn(api, "get").mockRejectedValue(failure(404));
        await expect(profileService.get()).resolves.toBeNull();
    });

    it("repassa as demais falhas", async () => {
        vi.spyOn(api, "get").mockRejectedValue(failure(500));
        await expect(profileService.get()).rejects.toThrow();
    });
});
