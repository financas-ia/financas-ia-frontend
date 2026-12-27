import { useRef, useState } from "react";
import { transactionService } from "@/features/transacoes/services/transaction.service";
import type { TransactionType } from "@/features/transacoes/types/transaction";

/**
 * Sugestão de categoria para o lançamento em digitação. É opcional: sem
 * resposta, erro ou limite de uso (429) apenas não há sugestão.
 */
export function useCategorySuggestion(description: string, type: TransactionType | "") {
    const [result, setResult] = useState<{ key: string; categoryId: string } | null>(null);
    const lastKey = useRef("");
    const keyOf = (text: string, kind: TransactionType | "") => `${kind}|${text.trim()}`;

    const request = async (nextType: TransactionType | "" = type) => {
        const text = description.trim();
        const key = keyOf(text, nextType);
        if (text.length < 3 || text.length > 200 || key === lastKey.current) return;
        lastKey.current = key;
        try {
            const categoryId = await transactionService.suggestCategory(text, nextType || undefined);
            if (categoryId) setResult({ key, categoryId });
        } catch {
            // segue sem sugestão: a escolha manual continua disponível
        }
    };

    // Uma resposta antiga não vale para a descrição ou o tipo atuais.
    const suggestedId = result?.key === keyOf(description, type) ? result.categoryId : null;

    return { suggestedId, request };
}
