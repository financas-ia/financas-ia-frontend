import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { POPOVER_BUTTON } from "@/components/ui/popover";
import { addDays, monthGrid, todayIso } from "@/lib/dates";
import { addMonths } from "@/lib/months";

interface CalendarProps {
    value: string;
    min?: string;
    max?: string;
    /** Abre na escolha de ano, para datas distantes como a de nascimento. */
    startWithYears?: boolean;
    onSelect: (iso: string) => void;
}

const WEEKDAYS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const YEARS_PER_PAGE = 12;
const SELECTED = "!bg-(--color-primary) text-(--color-background)";

const format = (iso: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("pt-BR", { ...options, timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

export default function Calendar({ value, min = "1900-01-01", max = "2100-12-31", startWithYears, onSelect }: CalendarProps) {
    const clamp = (iso: string) => (iso < min ? min : iso > max ? max : iso);
    const [focused, setFocused] = useState(() => clamp(value || todayIso()));
    const [view, setView] = useState<"days" | "months" | "years">(startWithYears && !value ? "years" : "days");
    const grid = useRef<HTMLDivElement>(null);
    const month = focused.slice(0, 7);
    const year = Number(focused.slice(0, 4));
    const firstYear = year - (year % YEARS_PER_PAGE);

    // O foco acompanha o dia escolhido pelas setas.
    useEffect(() => {
        if (view === "days") grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus({ preventScroll: true });
    }, [focused, view]);

    const move = (amount: number) => {
        if (view === "days") return setFocused(clamp(`${addMonths(month, amount)}-01`));
        const years = view === "months" ? amount : amount * YEARS_PER_PAGE;
        setFocused(clamp(`${year + years}-${focused.slice(5)}`));
    };

    const onKeyDown = (event: KeyboardEvent) => {
        const days: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
        if (event.key in days) {
            event.preventDefault();
            setFocused(clamp(addDays(focused, days[event.key])));
        } else if (event.key === "PageUp" || event.key === "PageDown") {
            event.preventDefault();
            setFocused(clamp(`${addMonths(month, event.key === "PageUp" ? -1 : 1)}-01`));
        }
    };

    const step = { days: "mês", months: "ano", years: "período" }[view];
    const title =
        view === "days"
            ? format(focused, { month: "long", year: "numeric" })
            : view === "months"
              ? String(year)
              : `${firstYear} a ${firstYear + YEARS_PER_PAGE - 1}`;

    return (
        <div className="w-[min(19rem,calc(100vw-2rem))] md:w-[17rem]">
            <div className="flex items-center justify-between gap-1">
                <button type="button" aria-label={`Voltar um ${step}`} className={POPOVER_BUTTON} onClick={() => move(-1)}>
                    <ChevronLeft size={18} aria-hidden="true" />
                </button>
                <button
                    type="button"
                    aria-live="polite"
                    className={`${POPOVER_BUTTON} flex-1 font-medium first-letter:uppercase`}
                    onClick={() => setView(view === "days" ? "years" : view === "years" ? "months" : "days")}
                >
                    {title}
                </button>
                <button type="button" aria-label={`Avançar um ${step}`} className={POPOVER_BUTTON} onClick={() => move(1)}>
                    <ChevronRight size={18} aria-hidden="true" />
                </button>
            </div>

            {view === "days" && (
                <div ref={grid} className="grid grid-cols-7 gap-0.5" onKeyDown={onKeyDown}>
                    {WEEKDAYS.map((name) => (
                        <span key={name} aria-hidden="true" className="py-1 text-center text-xs text-(--color-muted)">
                            {name}
                        </span>
                    ))}
                    {monthGrid(month).map((day, index) =>
                        day ? (
                            <button
                                key={day}
                                type="button"
                                tabIndex={day === focused ? 0 : -1}
                                aria-label={format(day, { day: "numeric", month: "long", year: "numeric" })}
                                aria-pressed={day === value}
                                aria-current={day === todayIso() ? "date" : undefined}
                                disabled={day < min || day > max}
                                className={`${POPOVER_BUTTON} !min-w-0 text-sm aria-[current=date]:font-bold aria-[current=date]:underline ${day === value ? SELECTED : ""}`}
                                onClick={() => onSelect(day)}
                            >
                                {Number(day.slice(8))}
                            </button>
                        ) : (
                            <span key={`empty-${index}`} />
                        ),
                    )}
                </div>
            )}

            {view === "months" && (
                <div className="grid grid-cols-3 gap-1">
                    {MONTHS.map((name, index) => {
                        const target = `${year}-${String(index + 1).padStart(2, "0")}`;
                        return (
                            <button
                                key={name}
                                type="button"
                                disabled={target < min.slice(0, 7) || target > max.slice(0, 7)}
                                className={`${POPOVER_BUTTON} ${target === month ? SELECTED : ""}`}
                                onClick={() => {
                                    setFocused(clamp(`${target}-01`));
                                    setView("days");
                                }}
                            >
                                {name}
                            </button>
                        );
                    })}
                </div>
            )}

            {view === "years" && (
                <div className="grid grid-cols-3 gap-1">
                    {Array.from({ length: YEARS_PER_PAGE }, (_, index) => firstYear + index).map((option) => (
                        <button
                            key={option}
                            type="button"
                            disabled={option < Number(min.slice(0, 4)) || option > Number(max.slice(0, 4))}
                            className={`${POPOVER_BUTTON} ${option === year ? SELECTED : ""}`}
                            onClick={() => {
                                setFocused(clamp(`${option}-${focused.slice(5)}`));
                                setView("months");
                            }}
                        >
                            {option}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
