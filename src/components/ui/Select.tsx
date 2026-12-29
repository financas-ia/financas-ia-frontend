import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown, CircleAlert } from "lucide-react";
import { fieldBorder, FIELD_CLASS, POPOVER_CLASS } from "@/components/ui/popover";
import { usePopover } from "@/hooks/usePopover";
import { findByTyping } from "@/lib/typeahead";

export interface SelectOption {
    value: string;
    label: string;
}

interface SelectProps {
    label: string;
    value: string;
    options: SelectOption[];
    onChange: (value: string) => void;
    onBlur?: () => void;
    error?: string;
    disabled?: boolean;
    id?: string;
    /** Classes do contêiner do campo, para sobrescrever o `w-[400px]` padrão. */
    wrapperClassName?: string;
    /** Rótulo ao lado do campo. */
    inline?: boolean;
}

export default function Select({ label, value, options, onChange, onBlur, error, disabled, id, wrapperClassName, inline }: SelectProps) {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    const listId = `${selectId}-list`;
    const errorId = `${selectId}-error`;
    const { isOpen, setIsOpen, close, anchorRef, popoverRef } = usePopover();
    const selected = Math.max(0, options.findIndex((option) => option.value === value));
    const [active, setActive] = useState(selected);
    const typed = useRef({ text: "", at: 0 });

    useEffect(() => {
        if (isOpen) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
    }, [isOpen, active, listId]);

    const open = () => {
        setActive(selected);
        setIsOpen(true);
    };

    const choose = (index: number) => {
        close();
        if (options[index] && options[index].value !== value) onChange(options[index].value);
    };

    const onKeyDown = (event: KeyboardEvent) => {
        const last = options.length - 1;
        const moves: Record<string, number> = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: last };
        if (event.key in moves) {
            event.preventDefault();
            if (!isOpen) return open();
            setActive(Math.min(Math.max(moves[event.key], 0), last));
        } else if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (isOpen) choose(active);
            else open();
        } else if (event.key === "Tab") {
            close();
        } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
            const now = event.timeStamp;
            const text = (now - typed.current.at > 600 ? "" : typed.current.text) + event.key;
            typed.current = { text, at: now };
            const found = findByTyping(options.map((option) => option.label), text, isOpen ? active : selected);
            if (found < 0) return;
            if (isOpen) setActive(found);
            else onChange(options[found].value);
        }
    };

    return (
        <div className={inline ? "flex items-center gap-2" : "flex flex-col gap-[5px]"}>
            <span id={`${selectId}-label`} className={inline ? "" : "text-base text-(--color-dark)"} onClick={() => document.getElementById(selectId)?.focus()}>
                {label}
            </span>
            <div ref={anchorRef} className={wrapperClassName ?? "w-[400px]"}>
                <button
                    type="button"
                    id={selectId}
                    data-popover-trigger
                    role="combobox"
                    aria-haspopup="listbox"
                    aria-expanded={isOpen}
                    aria-controls={isOpen ? listId : undefined}
                    aria-activedescendant={isOpen ? `${listId}-${active}` : undefined}
                    aria-labelledby={`${selectId}-label`}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? errorId : undefined}
                    disabled={disabled}
                    className={`${FIELD_CLASS} flex w-full items-center justify-between gap-2 px-3 text-left text-(--color-dark) disabled:cursor-not-allowed disabled:opacity-60 ${fieldBorder(Boolean(error))}`}
                    onClick={() => (isOpen ? close() : open())}
                    onKeyDown={onKeyDown}
                    onBlur={() => {
                        close();
                        onBlur?.();
                    }}
                >
                    <span className="truncate">{options[selected]?.label}</span>
                    <ChevronDown size={16} className="shrink-0 text-(--color-muted)" aria-hidden="true" />
                </button>
                {isOpen && (
                    <div
                        ref={popoverRef}
                        popover="manual"
                        role="listbox"
                        id={listId}
                        aria-labelledby={`${selectId}-label`}
                        className={`${POPOVER_CLASS} max-h-64 max-w-[calc(100vw-1rem)] overflow-y-auto !p-1`}
                        // O foco fica no campo enquanto se clica nas opções.
                        onPointerDown={(event) => event.preventDefault()}
                    >
                        {options.map((option, index) => (
                            <div
                                key={option.value}
                                id={`${listId}-${index}`}
                                role="option"
                                aria-selected={index === selected}
                                className={`flex min-h-11 md:min-h-9 cursor-pointer items-center justify-between gap-3 rounded-(--radius-sm) px-3 py-1 ${index === active ? "bg-(--color-primary)/20" : ""}`}
                                onPointerMove={() => setActive(index)}
                                onClick={() => choose(index)}
                            >
                                <span className="break-words">{option.label}</span>
                                {index === selected && <Check size={16} className="shrink-0 text-(--color-primary)" aria-hidden="true" />}
                            </div>
                        ))}
                    </div>
                )}
            </div>
            {error && (
                <span id={errorId} role="alert" className="flex items-center gap-1.5 text-sm text-(--color-danger-text)">
                    <CircleAlert size={14} aria-hidden="true" />
                    {error}
                </span>
            )}
        </div>
    );
}
