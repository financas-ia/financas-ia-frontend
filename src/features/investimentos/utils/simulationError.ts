import { isAxiosError } from "axios";

/** Mensagem do servidor em um 400; erros de campo vêm em `errors[].message`. */
export function getSimulationError(error: unknown): string {
    if (isAxiosError<{ message?: string; errors?: { message?: string }[] }>(error) && error.response?.status === 400) {
        const fields = error.response.data?.errors?.map((e) => e.message).filter(Boolean);
        const message = fields?.length ? fields.join(" ") : error.response.data?.message;
        if (message) return message;
    }
    return "Não foi possível simular agora. Tente novamente.";
}
