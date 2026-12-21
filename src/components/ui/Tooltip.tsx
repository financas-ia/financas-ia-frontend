import type { ReactNode } from "react";

interface TooltipProps {
    label: string;
    children: ReactNode;
}

export default function Tooltip({ label, children }: TooltipProps) {
    return (
        <div className="relative group">
            {children}
            <span
                role="tooltip"
                className="absolute left-full top-1/2 ml-2 -translate-y-1/2 whitespace-nowrap rounded-(--radius-sm) bg-(--color-secondary) px-2 py-1 text-xs text-(--color-on-dark-surface) shadow-(--shadow-md) opacity-0 pointer-events-none transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 z-50"
            >
                {label}
            </span>
        </div>
    );
}
