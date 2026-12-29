import { useState, type ReactNode, type SyntheticEvent } from "react";

interface TooltipProps {
    label: string;
    children: ReactNode;
    /** Onde aparece em relação ao elemento. */
    side?: "right" | "bottom";
}

/** Posição fixa na tela, para o rótulo não ser cortado por um contêiner com rolagem. */
export default function Tooltip({ label, children, side = "right" }: TooltipProps) {
    const [position, setPosition] = useState<{ top: number; left: number }>();

    const place = (event: SyntheticEvent<HTMLDivElement>) => {
        const { top, bottom, height, left, width, right } = event.currentTarget.getBoundingClientRect();
        setPosition(
            side === "right" ? { top: top + height / 2, left: right } : { top: bottom + 6, left: left + width / 2 },
        );
    };

    return (
        <div className="relative group" onMouseEnter={place} onFocus={place}>
            {children}
            <span
                role="tooltip"
                style={position}
                className={`${side === "right" ? "ml-2 -translate-y-1/2" : "-translate-x-1/2"} fixed whitespace-nowrap rounded-(--radius-sm) bg-(--color-secondary) px-2 py-1 text-xs text-(--color-on-dark-surface) shadow-(--shadow-md) opacity-0 pointer-events-none transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 z-50`}
            >
                {label}
            </span>
        </div>
    );
}
