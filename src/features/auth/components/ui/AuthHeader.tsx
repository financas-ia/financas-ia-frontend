import type { ReactNode } from "react";

export interface AuthHeaderProps {
    title: string;
    subtitle: ReactNode;
    stepKey?: string | number;
    /** Respiro em relação ao que vem acima (abas ou link), quando o formulário não o dá. */
    className?: string;
}

export default function AuthHeader({ title, subtitle, stepKey, className = "" }: AuthHeaderProps) {
    return (
        <div key={stepKey} className={`animate-[auth-rise_400ms_var(--ease-out-expo)_both] ${className}`}>
            <h1 className="text-2xl sm:text-3xl font-medium tracking-tight leading-tight text-(--color-dark)">{title}</h1>
            <p className="mt-2 text-base leading-relaxed text-(--color-muted)">{subtitle}</p>
        </div>
    );
}
