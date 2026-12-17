import type { ButtonHTMLAttributes, ReactNode } from "react";
import Button from "./Button";

interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
    active: boolean;
    onClick?: () => void;
    icon?: string;
    tone?: "success" | "danger";
    children: ReactNode;
}

export default function Chip({ active, onClick, icon, tone, children, ...props }: ChipProps) {
    return (
        <Button
            type="button"
            variant={active ? "primary" : "secondary"}
            tone={active ? tone : undefined}
            icon={icon}
            onClick={onClick}
            aria-current={active ? "page" : undefined}
            {...props}
        >
            {children}
        </Button>
    );
}
