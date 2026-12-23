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

function getScore(password: string): number {
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    return score;
}

export default function PasswordStrength({ password }: PasswordStrengthProps) {
    if (!password) {
        return <div className="min-h-5 mt-2" />;
    }

    const score = getScore(password);

    return (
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
    );
}
