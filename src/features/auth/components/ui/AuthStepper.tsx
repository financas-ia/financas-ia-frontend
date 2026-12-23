export interface AuthStepperProps {
    steps: string[];
    current: number;
    label: string;
}

export default function AuthStepper({ steps, current, label }: AuthStepperProps) {
    return (
        <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-(--color-primary)">
                Passo {current + 1} de {steps.length}{" "}
                <span className="normal-case tracking-normal font-medium text-(--color-muted)">· {steps[current]}</span>
            </p>
            <ol aria-label={label} className="mt-3 flex gap-1.5">
                {steps.map((step, index) => {
                    const isDone = index < current;
                    const isCurrent = index === current;

                    return (
                        <li
                            key={step}
                            aria-current={isCurrent ? "step" : undefined}
                            className="relative h-1 flex-1 overflow-hidden rounded-(--radius-full) bg-(--color-border)"
                        >
                            {isDone && <span className="absolute inset-0 bg-(--color-primary)" />}
                            {isCurrent && (
                                <span
                                    key={current}
                                    className="absolute inset-0 origin-left bg-(--color-primary) animate-[step-fill_450ms_var(--ease-out-expo)_both]"
                                />
                            )}
                            <span className="sr-only">
                                {step}, {isDone ? "concluído" : isCurrent ? "atual" : "pendente"}
                            </span>
                        </li>
                    );
                })}
            </ol>
            <p aria-live="polite" className="sr-only">
                Passo {current + 1} de {steps.length}: {steps[current]}
            </p>
        </div>
    );
}
