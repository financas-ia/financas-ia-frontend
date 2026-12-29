import { createContext, useContext } from "react";
import type { Subject } from "@/features/chatbot/utils/subjects";

export interface Assistant {
    /** Sem assunto, vale o da tela atual; com pergunta, ela já é enviada. */
    open: (subject?: Subject, question?: string) => void;
}

export const AssistantContext = createContext<Assistant | null>(null);

export function useAssistant(): Assistant {
    const assistant = useContext(AssistantContext);
    if (!assistant) throw new Error("useAssistant precisa estar dentro de AssistantProvider.");
    return assistant;
}
