import { useCallback, useLayoutEffect, useRef, useState } from "react";

/**
 * Painel flutuante ligado a um campo. Usa a camada superior do navegador (`popover`),
 * para não ser cortado por modais nem por áreas com rolagem.
 */
export function usePopover<Anchor extends HTMLElement = HTMLDivElement>() {
    const [isOpen, setIsOpen] = useState(false);
    const anchorRef = useRef<Anchor>(null);
    const popoverRef = useRef<HTMLDivElement>(null);
    const close = useCallback(() => setIsOpen(false), []);

    useLayoutEffect(() => {
        const anchor = anchorRef.current;
        const popover = popoverRef.current;
        if (!isOpen || !anchor || !popover) return;
        popover.showPopover?.();

        const place = () => {
            const rect = anchor.getBoundingClientRect();
            if (popover.getAttribute("role") === "listbox") popover.style.minWidth = `${rect.width}px`;
            const { offsetHeight: height, offsetWidth: width } = popover;
            const fitsAbove = rect.top - height - 4 > 0;
            const goesUp = rect.bottom + height + 4 > window.innerHeight && fitsAbove;
            popover.style.top = `${goesUp ? rect.top - height - 4 : rect.bottom + 4}px`;
            popover.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - width - 8))}px`;
        };
        const onPointerDown = (event: PointerEvent) => {
            const target = event.target as Node;
            if (!anchor.contains(target) && !popover.contains(target)) close();
        };
        // Na captura, para o Esc fechar só o painel e não o modal por baixo.
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;
            event.stopPropagation();
            event.preventDefault();
            anchor.querySelector<HTMLElement>("[data-popover-trigger]")?.focus();
            close();
        };

        place();
        // O conteúdo muda de tamanho (mês com mais semanas, troca de visão).
        const observer = new ResizeObserver(place);
        observer.observe(popover);
        window.addEventListener("scroll", place, true);
        window.addEventListener("resize", place);
        document.addEventListener("pointerdown", onPointerDown);
        document.addEventListener("keydown", onKeyDown, true);
        return () => {
            observer.disconnect();
            window.removeEventListener("scroll", place, true);
            window.removeEventListener("resize", place);
            document.removeEventListener("pointerdown", onPointerDown);
            document.removeEventListener("keydown", onKeyDown, true);
        };
    }, [isOpen, close]);

    return { isOpen, setIsOpen, close, anchorRef, popoverRef };
}
