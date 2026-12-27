import { describe, expect, it, vi } from "vitest";
import { api } from "@/services/api";
import { chatService } from "@/features/chatbot/services/chat.service";

vi.mock("@/services/api", () => ({ api: { delete: vi.fn(), post: vi.fn() } }));

describe("chatService.clearHistory", () => {
    it("apaga o histórico do assistente e repassa a falha", async () => {
        vi.mocked(api.delete).mockResolvedValueOnce({});
        await chatService.clearHistory();
        expect(api.delete).toHaveBeenCalledWith("/ia/chat");

        vi.mocked(api.delete).mockRejectedValueOnce(new Error("falhou"));
        await expect(chatService.clearHistory()).rejects.toThrow("falhou");
    });
});
