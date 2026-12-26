import { Check, Circle } from "lucide-react";
import { PASSWORD_CRITERIA, passwordScore } from "@/lib/validators";

export interface PasswordStrengthProps {
    password: string;
}

const LABELS = ["Fraca", "Fraca", "Média", "Boa", "Forte"];
const BAR_COLORS = ["bg-(--color-danger)", "bg-(--color-danger)", "bg-(--color-warning)", "bg-(--color-primary)", "bg-(--color-success)"];
const LABEL_COLORS = [
    "text-(--color-danger-text)",
    "text-(--color-danger-text)",
    "text-(--color-warning-text)",
    "text-(--color-primary)",
    "text-(--color-success-text)",
];

function CriteriaList({ password }: PasswordStrengthProps) {
    const results = PASSWORD_CRITERIA.map((criterion) => ({ ...criterion, met: criterion.test(password) }));
    const metCount = results.filter((criterion) => criterion.met).length;

    return (
        <>
            <ul aria-label="Critérios da senha" className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1">
                {results.map(({ id, label, met }) => {
                    const Icon = met ? Check : Circle;
                    return (
                        <li
                            key={id}
                            className={`flex items-center gap-1.5 text-xs ${met ? "text-(--color-success-text)" : "text-(--color-muted)"}`}
                        >
                            <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            {label}
                            <span className="sr-only">{met ? ": atendido" : ": pendente"}</span>
                        </li>
                    );
                })}
            </ul>
            <span aria-live="polite" className="sr-only">
                {password ? `${metCount} de ${results.length} critérios atendidos` : ""}
            </span>
        </>
    );
}

export default function PasswordStrength({ password }: PasswordStrengthProps) {
    if (!password) {
        return (
            <>
                <div className="min-h-5 mt-2" />
                <CriteriaList password={password} />
            </>
        );
    }

    const score = passwordScore(password);

    return (
        <>
            <div className="min-h-5 mt-2">
                <div className="flex items-center gap-3">
                    <div className="flex flex-1 items-center gap-1">
                        {[0, 1, 2, 3].map((index) => (
                            <span
                                key={index}
                                className={`h-1 flex-1 rounded-(--radius-full) transition-colors duration-300 ${
                                    index < score ? BAR_COLORS[score] : "bg-(--color-border)"
                                }`}
                            />
                        ))}
                    </div>
                    <span aria-live="polite" className={`w-12 text-right text-xs font-medium ${LABEL_COLORS[score]}`}>
                        <span className="sr-only">Força da senha: </span>
                        {LABELS[score]}
                    </span>
                </div>
            </div>
            <CriteriaList password={password} />
        </>
    );
}
