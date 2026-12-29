import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { POPOVER_BUTTON as BUTTON, POPOVER_CLASS } from "@/components/ui/popover";
import { usePopover } from "@/hooks/usePopover";
import { addMonths } from "@/lib/months";

interface MonthPickerProps {
    label: string;
    /** `yyyy-MM`. */
    value: string;
    min: string;
    max: string;
    onChange: (month: string) => void;
}

const NAMES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

function fullName(month: string): string {
    const [year, number] = month.split("-").map(Number);
    return new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" }).format(
        Date.UTC(year, number - 1, 1),
    );
}

/** Escolha de mês com setas que atravessam o ano e uma grade dos doze meses. */
export default function MonthPicker({ label, value, min, max, onChange }: MonthPickerProps) {
    const { isOpen, setIsOpen, close, anchorRef, popoverRef } = usePopover();
    const [year, setYear] = useState(() => Number(value.slice(0, 4)));

    const toggle = () => {
        setYear(Number(value.slice(0, 4)));
        setIsOpen((open) => !open);
    };

    const choose = (month: string) => {
        onChange(month);
        anchorRef.current?.querySelector<HTMLElement>("[data-popover-trigger]")?.focus();
        close();
    };

    return (
        <div ref={anchorRef} className="relative flex w-full max-w-[280px] flex-col gap-[5px]">
            <span className="text-base text-(--color-dark)">{label}</span>
            <div className="flex items-center gap-1 rounded-(--radius-md) border border-(--color-border) bg-(--color-surface) p-1">
                <button
                    type="button"
                    aria-label="Mês anterior"
                    className={BUTTON}
                    disabled={value <= min}
                    onClick={() => onChange(addMonths(value, -1))}
                >
                    <ChevronLeft size={18} aria-hidden="true" />
                </button>
                <button
                    type="button"
                    data-popover-trigger
                    aria-expanded={isOpen}
                    aria-label={`${label}: ${fullName(value)}. Escolher outro`}
                    className={`${BUTTON} flex-1 font-medium text-(--color-dark) first-letter:uppercase`}
                    onClick={toggle}
                >
                    {fullName(value)}
                </button>
                <button
                    type="button"
                    aria-label="Próximo mês"
                    className={BUTTON}
                    disabled={value >= max}
                    onClick={() => onChange(addMonths(value, 1))}
                >
                    <ChevronRight size={18} aria-hidden="true" />
                </button>
            </div>
            {isOpen && (
                <div ref={popoverRef} popover="manual" role="dialog" aria-label={label} className={POPOVER_CLASS}>
                    <div className="flex items-center justify-between">
                        <button
                            type="button"
                            aria-label="Ano anterior"
                            className={BUTTON}
                            disabled={year <= Number(min.slice(0, 4))}
                            onClick={() => setYear(year - 1)}
                        >
                            <ChevronLeft size={18} aria-hidden="true" />
                        </button>
                        <strong className="font-medium text-(--color-dark)" aria-live="polite">
                            {year}
                        </strong>
                        <button
                            type="button"
                            aria-label="Próximo ano"
                            className={BUTTON}
                            disabled={year >= Number(max.slice(0, 4))}
                            onClick={() => setYear(year + 1)}
                        >
                            <ChevronRight size={18} aria-hidden="true" />
                        </button>
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                        {NAMES.map((name, index) => {
                            const month = `${year}-${String(index + 1).padStart(2, "0")}`;
                            const isSelected = month === value;
                            return (
                                <button
                                    key={name}
                                    type="button"
                                    aria-label={fullName(month)}
                                    aria-pressed={isSelected}
                                    disabled={month < min || month > max}
                                    className={`${BUTTON} ${isSelected ? "!bg-(--color-primary) text-(--color-background)" : "text-(--color-dark)"}`}
                                    onClick={() => choose(month)}
                                >
                                    {name}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
