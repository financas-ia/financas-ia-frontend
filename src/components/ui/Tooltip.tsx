import { useState, type ReactNode, type SyntheticEvent } from "react";

interface TooltipProps {
    label: string;
    children: ReactNode;
}

/** Posição fixa na tela, para o rótulo não ser cortado por um contêiner com rolagem. */
export default function Tooltip({ label, children }: TooltipProps) {
    const [position, setPosition] = useState<{ top: number; left: number }>();

    const place = (event: SyntheticEvent<HTMLDivElement>) => {
        const { top, height, right } = event.currentTarget.getBoundingClientRect();
        setPosition({ top: top + height / 2, left: right });
    };

    return (
        <div className="relative group" onMouseEnter={place} onFocus={place}>
            {children}
            <span
                role="tooltip"
                style={position}
                className="fixed ml-2 -translate-y-1/2 whitespace-nowrap rounded-(--radius-sm) bg-(--color-secondary) px-2 py-1 text-xs text-(--color-on-dark-surface) shadow-(--shadow-md) opacity-0 pointer-events-none transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 z-50"
            >
                {label}
            </span>
        </div>
    );
}
