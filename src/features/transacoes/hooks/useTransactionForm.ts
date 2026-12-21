import { useState } from "react";
import { transactionService } from "@/features/transacoes/services/transaction.service";
import { getCurrentMonthEnd, toDateInputValue, toOffsetDateTime } from "@/features/transacoes/utils/format";
import type {
    CreateTransactionPayload,
    Transaction,
    TransactionType,
    UpdateTransactionPayload,
} from "@/features/transacoes/types/transaction";

export interface TransactionFormValues {
    type: TransactionType | "";
    amount: string;
    description: string;
    categoryId: string;
    date: string;
}

const FIELD_ORDER: (keyof TransactionFormValues)[] = ["type", "amount", "description", "categoryId", "date"];

function buildInitialValues(transaction: Transaction | null): TransactionFormValues {
    if (!transaction) {
        return { type: "", amount: "", description: "", categoryId: "", date: "" };
    }
    return {
        type: transaction.type,
        amount: String(Math.abs(transaction.amount)),
        description: transaction.description,
        categoryId: transaction.categoryId,
        date: toDateInputValue(transaction.date),
    };
}

export interface SubmitResult {
    success: boolean;
    firstInvalidField?: keyof TransactionFormValues;
}

/** Transação importada da Pluggy: só a categoria pode ser alterada no backend. */
function isPluggyTransaction(transaction: Transaction | null): boolean {
    return transaction?.source === "PLUGGY";
}

export function useTransactionForm(
    transaction: Transaction | null,
    onSaved: (transaction: Transaction, mode: "create" | "edit") => void
) {
    const [values, setValues] = useState<TransactionFormValues>(() => buildInitialValues(transaction));
    const [errors, setErrors] = useState<Partial<Record<keyof TransactionFormValues, string>>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [apiError, setApiError] = useState<string | null>(null);

    const maxDate = getCurrentMonthEnd();
    const isPluggy = isPluggyTransaction(transaction);

    const validateField = (field: keyof TransactionFormValues, vals: TransactionFormValues): string | undefined => {
        // Em transação Pluggy, só a categoria é editável; os demais campos já
        // chegam preenchidos e válidos, então não há o que revalidar neles.
        if (isPluggy && field !== "categoryId") return undefined;

        switch (field) {
            case "type":
                return vals.type ? undefined : "Selecione o tipo do lançamento.";
            case "amount": {
                if (!vals.amount.trim()) return "Informe um valor válido maior que zero.";
                const parsed = Number(vals.amount);
                if (Number.isNaN(parsed)) return "Informe um valor válido maior que zero.";
                if (parsed < 0) return "O valor não pode ser negativo.";
                if (parsed === 0) return "Informe um valor válido maior que zero.";
                return undefined;
            }
            case "description":
                return vals.description.trim().length < 2 ? "Informe uma descrição." : undefined;
            case "categoryId":
                return vals.categoryId ? undefined : "Selecione uma categoria.";
            case "date":
                if (!vals.date) return "A data não pode ser posterior ao mês atual.";
                if (vals.date > maxDate) return "A data não pode ser posterior ao mês atual.";
                return undefined;
            default:
                return undefined;
        }
    };

    const runValidation = (field: keyof TransactionFormValues, vals: TransactionFormValues) => {
        const message = validateField(field, vals);
        setErrors((prev) => {
            const next = { ...prev };
            if (message) next[field] = message;
            else delete next[field];
            return next;
        });
        return message;
    };

    const handleChange = (field: keyof TransactionFormValues, value: string) => {
        setValues((prev) => ({ ...prev, [field]: value }));
    };

    const handleBlur = (field: keyof TransactionFormValues) => {
        runValidation(field, values);
    };

    const handleSubmit = async (): Promise<SubmitResult> => {
        const nextErrors: Partial<Record<keyof TransactionFormValues, string>> = {};
        FIELD_ORDER.forEach((field) => {
            const message = validateField(field, values);
            if (message) nextErrors[field] = message;
        });
        setErrors(nextErrors);

        const firstInvalidField = FIELD_ORDER.find((field) => nextErrors[field]);
        if (firstInvalidField) {
            return { success: false, firstInvalidField };
        }

        setApiError(null);
        setIsSubmitting(true);
        try {
            let saved: Transaction;
            if (transaction && isPluggy) {
                // Transação importada: o backend só aceita a troca de categoria.
                const payload: UpdateTransactionPayload = { categoryId: values.categoryId };
                saved = await transactionService.update(transaction.id, payload);
            } else {
                const payload: CreateTransactionPayload = {
                    type: values.type as TransactionType,
                    amount: Number(values.amount),
                    description: values.description.trim(),
                    categoryId: values.categoryId,
                    date: toOffsetDateTime(values.date),
                };
                saved = transaction
                    ? await transactionService.update(transaction.id, payload)
                    : await transactionService.create(payload);
            }

            onSaved(saved, transaction ? "edit" : "create");
            return { success: true };
        } catch {
            setApiError("Não foi possível salvar o lançamento. Tente novamente.");
            return { success: false };
        } finally {
            setIsSubmitting(false);
        }
    };

    return {
        values,
        errors,
        apiError,
        isSubmitting,
        maxDate,
        isPluggy,
        handleChange,
        handleBlur,
        handleSubmit,
    };
}
