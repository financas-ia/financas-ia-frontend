import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { useIsMobile } from "@/hooks/useIsMobile";

/** No celular, o conteúdo começa recolhido e só é montado quando a pessoa pede. */
export default function CollapsibleOnMobile({ title, children }: { title: string; children: ReactNode }) {
    const isMobile = useIsMobile();
    const [isOpen, setIsOpen] = useState(false);

    if (!isMobile) return children;

    return (
        <div className="flex flex-col gap-3">
            <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setIsOpen((value) => !value)}
                className="flex min-h-11 items-center justify-between gap-3 rounded-(--radius-md) border border-(--color-border) px-4 py-2 text-left text-sm text-(--color-dark) focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary)"
            >
                {title}
                <ChevronDown className={`h-4 w-4 shrink-0 ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
            </button>
            {isOpen && children}
        </div>
    );
}
