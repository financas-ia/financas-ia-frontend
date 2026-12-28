import type { HTMLAttributes, ReactNode } from "react";

type BadgeVariant = "success" | "danger" | "default";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    variant?: BadgeVariant;
    children: ReactNode;
}

const variantClasses: Record<BadgeVariant, string> = {
    success: "bg-(--color-success)/15 text-(--color-success-text)",
    danger: "bg-(--color-danger)/15 text-(--color-danger-text)",
    default: "bg-(--color-primary)/15 text-(--color-primary-text)",
};

export default function Badge({ variant = "default", children, className = "", ...props }: BadgeProps) {
    return (
        <span
            className={`inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-(--radius-full) text-xs font-medium ${variantClasses[variant]} ${className}`}
            {...props}
        >
            {children}
        </span>
    );
}
