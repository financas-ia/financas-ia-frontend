import type { ChatAction } from "@/features/chatbot/types/chat";

export interface ActionLink {
    to: string;
    label: string;
}

/** Botão a mostrar junto da resposta; `null` para ação ausente, desconhecida ou sem o que revisar. */
export function actionLink(action: ChatAction | undefined): ActionLink | null {
    if (action?.type !== "REVIEW_UNCATEGORIZED" || !(action.count > 0)) return null;
    const count = action.count === 1 ? "1 lançamento" : `${action.count} lançamentos`;
    return { to: "/transacoes/organizar", label: `Revisar ${count} em Outros` };
}
