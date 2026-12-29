import { forwardRef, type HTMLAttributes, type ReactNode } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
    children: ReactNode;
    /** `hero`: o único destaque da tela. `quiet`: informação de apoio. */
    level?: "hero" | "default" | "quiet";
}

const LEVELS = {
    hero: "bg-(--color-hero) text-white shadow-(--shadow-md)",
    default: "bg-(--color-surface) shadow-(--shadow-sm)",
    quiet: "border border-(--color-border)",
};

const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
    { children, className = "", level = "default", ...props },
    ref
) {
    return (
        <div
            ref={ref}
            className={`rounded-(--radius-md) p-4 ${LEVELS[level]} ${className}`}
            {...props}
        >
            {children}
        </div>
    );
});

export default Card;
