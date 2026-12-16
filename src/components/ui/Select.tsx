import React from "react";

export interface SelectOption {
    value: string;
    label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label: string;
    icon?: string;
    options: SelectOption[];
}

export default function Select({ id, name, label, icon, options, ...props }: SelectProps) {
    const generatedId = React.useId();
    const selectId = id ?? name ?? generatedId;

    return (
        <div className="flex flex-col gap-[5px]">
            <label htmlFor={selectId} className="text-base text-(--color-dark)">{label}</label>
            <div className="relative flex items-center">
                {icon && <img src={icon} alt="Icone" className="absolute left-3 w-[20px] h-[20px]" />}
                <select
                    id={selectId}
                    name={name}
                    className={`w-[400px] h-[40px] rounded-(--radius-md) border-solid border-(--color-dark)/20 px-3 bg-(--color-surface) ${icon ? 'pl-10' : 'pl-3'} focus:border-(--color-primary) outline-none focus:ring-1 focus:ring-(--color-primary)`}
                    {...props}
                >
                    {options.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
}
