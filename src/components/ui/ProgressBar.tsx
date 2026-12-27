type ProgressBarVariant = "primary" | "success" | "warning" | "danger";

interface ProgressBarProps {
    /** Percentual real (pode ultrapassar 100). A barra visual é sempre clampada em 100%. */
    percent: number;
    variant?: ProgressBarVariant;
    "aria-label": string;
    /** Texto alternativo para leitores de tela quando o percentual ultrapassa 100%. */
    valueText?: string;
}

const variantClasses: Record<ProgressBarVariant, string> = {
    primary: "bg-(--color-primary)",
    success: "bg-(--color-success)",
    warning: "bg-(--color-warning)",
    danger: "bg-(--color-danger)",
};

export default function ProgressBar({ percent, variant = "primary", valueText, ...props }: ProgressBarProps) {
    const clampedPercent = Math.min(Math.max(percent, 0), 100);

    return (
        <div
            role="progressbar"
            aria-valuenow={Math.round(percent)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuetext={valueText}
            aria-label={props["aria-label"]}
            className="h-2 w-full rounded-(--radius-full) bg-(--color-dark)/10"
        >
            <div
                className={`animate-grow h-2 rounded-(--radius-full) transition-[width] duration-500 ${variantClasses[variant]}`}
                style={{ width: `${clampedPercent}%` }}
            />
        </div>
    );
}
