import React from "react";

export interface SelectOption {
    value: string;
    label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label: string;
    icon?: string;
    options: SelectOption[];
    error?: string;
    /** Classes aplicadas ao wrapper do `<select>`, para sobrescrever o `w-[400px]` padrão em contextos de grid/flex (ex. filtros). */
    wrapperClassName?: string;
}

export default function Select({ id, name, label, icon, options, error, wrapperClassName, ...props }: SelectProps) {
    const generatedId = React.useId();
    const selectId = id ?? name ?? generatedId;
    const errorId = `${selectId}-error`;
    const hasError = Boolean(error);

    return (
        <div className="flex flex-col gap-[5px]">
            <label htmlFor={selectId} className="text-base text-(--color-dark)">{label}</label>
            <div className={`relative flex items-center ${wrapperClassName ?? "w-[400px]"}`}>
                {icon && <img src={icon} alt="Icone" className="absolute left-3 w-[20px] h-[20px]" />}
                <select
                    id={selectId}
                    name={name}
                    aria-invalid={hasError || undefined}
                    aria-describedby={hasError ? errorId : undefined}
                    className={`w-full h-[40px] rounded-(--radius-md) border border-solid px-3 bg-(--color-surface) ${icon ? 'pl-10' : 'pl-3'} outline-none transition-[border-color,box-shadow] duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 ${hasError ? 'border-(--color-danger-text) focus:border-(--color-danger-text) focus-visible:ring-(--color-danger-text)' : 'border-(--color-border) focus:border-(--color-primary) focus-visible:ring-(--color-primary)'}`}
                    {...props}
                >
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            </div>
            {hasError && (
                <span id={errorId} role="alert" className="text-sm text-(--color-danger-text)">
                    {error}
                </span>
            )}
        </div>
    );
}
