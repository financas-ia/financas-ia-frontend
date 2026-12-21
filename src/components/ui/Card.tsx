import { forwardRef, type HTMLAttributes, type ReactNode } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
    children: ReactNode;
}

const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
    { children, className = "", ...props },
    ref
) {
    return (
        <div
            ref={ref}
            className={`bg-(--color-surface) rounded-(--radius-md) shadow-(--shadow-sm) p-4 ${className}`}
            {...props}
        >
            {children}
        </div>
    );
});

export default Card;
