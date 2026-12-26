import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { toast } from "react-toastify";
import { markServerAwake, mightBeAsleep, watchRequest } from "@/services/serverWake";

vi.mock("react-toastify", () => ({ toast: { info: vi.fn(), dismiss: vi.fn() } }));

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
});

describe("serverWake", () => {
    it("avisa só quando a resposta demora e o servidor pode estar adormecido", () => {
        const done = watchRequest();
        vi.advanceTimersByTime(4_000);
        expect(toast.info).not.toHaveBeenCalled();
        vi.advanceTimersByTime(1_000);
        expect(toast.info).toHaveBeenCalledOnce();
        done();
        expect(toast.dismiss).toHaveBeenCalled();
    });

    it("não avisa depois de uma resposta recente", () => {
        markServerAwake();
        expect(mightBeAsleep()).toBe(false);
        const done = watchRequest();
        vi.advanceTimersByTime(20_000);
        expect(toast.info).not.toHaveBeenCalled();
        done();

        vi.advanceTimersByTime(10 * 60_000);
        expect(mightBeAsleep()).toBe(true);
    });
});
