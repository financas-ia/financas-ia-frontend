import { useId, useState, type ComponentType } from "react";
import { CalendarDays, CircleAlert } from "lucide-react";
import Calendar from "@/components/ui/Calendar";
import { fieldBorder, FIELD_CLASS, POPOVER_CLASS } from "@/components/ui/popover";
import { usePopover } from "@/hooks/usePopover";
import { brToIso, isoToBr, maskDate } from "@/lib/dates";

interface DatePickerProps {
    label: string;
    /** `yyyy-MM-dd` ou "". */
    value: string;
    onChange: (value: string) => void;
    onBlur?: () => void;
    min?: string;
    max?: string;
    error?: string;
    disabled?: boolean;
    id?: string;
    wrapperClassName?: string;
    startWithYears?: boolean;
    /** Ícone e altura dos campos das telas de acesso. */
    icon?: ComponentType<{ size?: number; className?: string; "aria-hidden"?: boolean }>;
}

/** Campo de data: aceita digitar `dd/mm/aaaa` ou escolher no calendário. */
export default function DatePicker({
    label,
    value,
    onChange,
    onBlur,
    min,
    max,
    error,
    disabled,
    id,
    wrapperClassName,
    startWithYears,
    icon: Icon,
}: DatePickerProps) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const { isOpen, setIsOpen, close, anchorRef, popoverRef } = usePopover();
    const [text, setText] = useState(() => isoToBr(value));
    const [synced, setSynced] = useState(value);
    const [isIncomplete, setIsIncomplete] = useState(false);
    // Valor trocado por fora (limpar filtros, carregar um registro) atualiza o texto.
    if (value !== synced) {
        setSynced(value);
        setText(isoToBr(value));
        setIsIncomplete(false);
    }
    // Data digitada pela metade ou inexistente não vira valor; avisar ao sair do campo.
    const message = isIncomplete ? "Informe a data como dd/mm/aaaa." : error;

    const emit = (iso: string) => {
        setSynced(iso);
        if (iso !== value) onChange(iso);
    };

    return (
        <div className={wrapperClassName ?? "flex w-full max-w-[400px] flex-col gap-[5px]"}>
            <label htmlFor={inputId} className={Icon ? "text-sm font-medium text-(--color-dark)" : "text-base text-(--color-dark)"}>
                {label}
            </label>
            <div
                ref={anchorRef}
                className={`${FIELD_CLASS} flex items-center ${Icon ? "!h-12 !bg-(--color-field)" : ""} ${fieldBorder(Boolean(message))} ${disabled ? "opacity-60" : ""}`}
                onBlur={(event) => {
                    if (event.currentTarget.contains(event.relatedTarget)) return;
                    setIsIncomplete(text !== "" && !brToIso(text));
                    onBlur?.();
                }}
            >
                {Icon && <Icon size={18} className="ml-3.5 shrink-0 text-(--color-muted)" aria-hidden />}
                <input
                    id={inputId}
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="dd/mm/aaaa"
                    value={text}
                    disabled={disabled}
                    aria-invalid={message ? true : undefined}
                    aria-describedby={message ? errorId : undefined}
                    className="h-full w-full min-w-0 bg-transparent pl-3 text-(--color-dark) outline-none placeholder:text-(--color-muted)"
                    onChange={(event) => {
                        const next = maskDate(event.target.value);
                        setText(next);
                        setIsIncomplete(false);
                        emit(brToIso(next) ?? "");
                    }}
                />
                <button
                    type="button"
                    data-popover-trigger
                    aria-label={`Abrir calendário de ${label.toLowerCase()}`}
                    aria-expanded={isOpen}
                    disabled={disabled}
                    className="flex h-full min-w-10 shrink-0 items-center justify-center rounded-(--radius-md) text-(--color-muted) hover:enabled:text-(--color-dark) focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary)"
                    onClick={() => setIsOpen((open) => !open)}
                >
                    <CalendarDays size={18} aria-hidden="true" />
                </button>
                {isOpen && (
                    <div ref={popoverRef} popover="manual" role="dialog" aria-label={label} className={POPOVER_CLASS}>
                        <Calendar
                            value={value}
                            min={min}
                            max={max}
                            startWithYears={startWithYears}
                            onSelect={(iso) => {
                                setText(isoToBr(iso));
                                setIsIncomplete(false);
                                emit(iso);
                                anchorRef.current?.querySelector<HTMLElement>("[data-popover-trigger]")?.focus();
                                close();
                            }}
                        />
                    </div>
                )}
            </div>
            {message && (
                <span id={errorId} role="alert" className="flex items-center gap-1.5 text-sm text-(--color-danger-text)">
                    <CircleAlert size={14} aria-hidden="true" />
                    {message}
                </span>
            )}
        </div>
    );
}
