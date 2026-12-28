import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAssistant } from "@/features/chatbot/context/assistantContext";
import type { Subject } from "@/features/chatbot/utils/subjects";

/** Endereços antigos das conversas: abrem o assistente no assunto e mostram a tela relacionada. */
export default function OpenAssistant({ subject, to }: { subject: Subject; to: string }) {
    const { open } = useAssistant();

    useEffect(() => {
        open(subject);
        // Só na chegada: `open` muda junto com o endereço.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return <Navigate to={to} replace />;
}
