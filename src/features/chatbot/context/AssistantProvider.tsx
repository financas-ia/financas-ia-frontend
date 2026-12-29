import { useCallback, useMemo, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import AssistantSheet from "@/features/chatbot/components/AssistantSheet";
import { AssistantContext } from "@/features/chatbot/context/assistantContext";
import { useChat } from "@/features/chatbot/hooks/useChat";
import { subjectForPath, type Subject } from "@/features/chatbot/utils/subjects";
import { investmentService } from "@/features/investimentos/services/investment.service";

/**
 * Guarda as duas conversas acima das telas, para continuarem ao navegar. Fica
 * dentro da área autenticada: ao sair, elas são descartadas.
 */
export default function AssistantProvider({ children }: { children: ReactNode }) {
    const { pathname } = useLocation();
    const gastos = useChat();
    const investimentos = useChat(investmentService.sendMessage);
    const [subject, setSubject] = useState<Subject>("gastos");
    const [isOpen, setIsOpen] = useState(false);
    const sendGastos = gastos.sendMessage;
    const sendInvestimentos = investimentos.sendMessage;

    const open = useCallback(
        (next?: Subject, question?: string) => {
            const target = next ?? subjectForPath(pathname);
            setSubject(target);
            setIsOpen(true);
            if (question) (target === "gastos" ? sendGastos : sendInvestimentos)(question);
        },
        [pathname, sendGastos, sendInvestimentos],
    );

    const value = useMemo(() => ({ open }), [open]);

    return (
        <AssistantContext.Provider value={value}>
            {children}
            <AssistantSheet
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                subject={subject}
                onSubjectChange={setSubject}
                chats={{ gastos, investimentos }}
            />
        </AssistantContext.Provider>
    );
}
