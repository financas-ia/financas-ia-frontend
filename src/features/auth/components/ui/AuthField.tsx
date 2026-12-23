import React from "react";
import type { LucideIcon } from "lucide-react";
import { Eye, EyeOff, CircleAlert } from "lucide-react";

export interface AuthFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    name: string;
    icon?: LucideIcon;
    error?: string;
    hint?: string;
    optional?: boolean;
    labelAction?: React.ReactNode;
    trailing?: React.ReactNode;
    onTogglePassword?: () => void;
    showPassword?: boolean;
}

const AuthField = React.forwardRef<HTMLInputElement, AuthFieldProps>(function AuthField({
    label,
    name,
    icon: Icon,
    error,
    hint,
    optional,
    labelAction,
    trailing,
    onTogglePassword,
    showPassword,
    id,
    className,
    disabled,
    ...props
}, ref) {
    const generatedId = React.useId();
    const inputId = id ?? name ?? generatedId;
    const hintId = `${inputId}-hint`;
    const errorId = `${inputId}-error`;
    const hasError = Boolean(error);

    const describedBy = [hint && !hasError ? hintId : null, hasError ? errorId : null]
        .filter(Boolean)
        .join(" ") || undefined;

    const hasPasswordToggle = Boolean(onTogglePassword);

    return (
        <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
                <label htmlFor={inputId} className="text-sm font-medium text-(--color-dark)">
                    {label}
                    {optional && <span className="font-normal text-(--color-muted)"> (opcional)</span>}
                </label>
                {labelAction}
            </div>
            <div
                className={`group relative flex h-12 items-center rounded-(--radius-md) border bg-(--color-field) shadow-(--shadow-input) transition-[border-color,box-shadow] duration-150 ease-out ${
                    hasError
                        ? "border-(--color-danger-text) hover:border-(--color-danger-text) focus-within:border-(--color-danger-text) focus-within:shadow-(--shadow-focus-danger)"
                        : "border-(--color-border) hover:border-(--color-border-strong) focus-within:border-(--color-primary) focus-within:shadow-(--shadow-focus-ring)"
                } ${disabled ? "opacity-60 bg-(--color-surface-sunken)" : ""}`}
            >
                {Icon && (
                    <Icon
                        aria-hidden
                        className={`pointer-events-none absolute left-3.5 size-[18px] transition-colors duration-150 ${
                            hasError ? "text-(--color-danger-text)" : "text-(--color-muted) group-focus-within:text-(--color-primary)"
                        }`}
                    />
                )}
                <input
                    ref={ref}
                    id={inputId}
                    name={name}
                    aria-invalid={hasError || undefined}
                    aria-describedby={describedBy}
                    disabled={disabled}
                    className={`h-full w-full rounded-(--radius-md) bg-transparent text-base text-(--color-dark) placeholder:text-(--color-muted) outline-none ${
                        Icon ? "pl-11" : "pl-3.5"
                    } ${hasPasswordToggle && trailing ? "pr-20" : hasPasswordToggle || trailing ? "pr-12" : "pr-3.5"} ${className ?? ""}`}
                    {...props}
                />
                {hasPasswordToggle && (
                    <button
                        type="button"
                        onClick={onTogglePassword}
                        aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                        aria-pressed={showPassword}
                        className="absolute right-1.5 flex size-9 items-center justify-center rounded-(--radius-sm) text-(--color-muted) transition-colors hover:bg-(--color-surface-sunken) hover:text-(--color-dark) focus-visible:outline-2 focus-visible:outline-(--color-primary)"
                    >
                        {showPassword ? (
                            <EyeOff key="hide" size={18} className="animate-[icon-swap_200ms_var(--ease-out-expo)]" />
                        ) : (
                            <Eye key="show" size={18} className="animate-[icon-swap_200ms_var(--ease-out-expo)]" />
                        )}
                    </button>
                )}
                {trailing && (
                    <span className={hasPasswordToggle ? "absolute right-12" : "absolute right-3.5"}>{trailing}</span>
                )}
            </div>
            {hasError ? (
                <p id={errorId} role="alert" className="flex items-center gap-1.5 text-sm font-medium text-(--color-danger-text) animate-[field-error-in_180ms_var(--ease-out-expo)]">
                    <CircleAlert size={14} aria-hidden />
                    {error}
                </p>
            ) : hint ? (
                <p id={hintId} className="text-sm text-(--color-muted)">{hint}</p>
            ) : null}
        </div>
    );
});

export default AuthField;
