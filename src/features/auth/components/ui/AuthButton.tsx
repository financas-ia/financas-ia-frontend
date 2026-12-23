import React from "react";
import { ArrowLeft, Loader2 } from "lucide-react";

export interface AuthButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant: "primary" | "ghost";
    loading?: boolean;
    icon?: React.ReactNode;
}

export default function AuthButton({ variant, loading, icon, children, className, disabled, ...props }: AuthButtonProps) {
    if (variant === "ghost") {
        return (
            <button
                type="button"
                disabled={disabled || loading}
                className={`group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-(--radius-md) border border-(--color-border) bg-transparent px-4 text-sm font-medium text-(--color-dark) transition-colors duration-150 hover:border-(--color-border-strong) hover:bg-(--color-surface-sunken) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${className ?? ""}`}
                {...props}
            >
                <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-0.5" aria-hidden />
                {children}
            </button>
        );
    }

    return (
        <button
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            className={`group relative inline-flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-(--radius-md) px-5 text-base font-semibold bg-(--color-primary) text-(--color-on-primary) shadow-(--shadow-button-primary) transition-[background-color,box-shadow,transform] duration-150 ease-out hover:bg-(--color-primary-hover) active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:bg-gradient-to-b before:from-(--color-on-dark-surface)/15 before:to-transparent ${className ?? ""}`}
            {...props}
        >
            {children}
            {loading ? (
                <Loader2 size={18} className="animate-spin" aria-hidden />
            ) : (
                icon
            )}
        </button>
    );
}
