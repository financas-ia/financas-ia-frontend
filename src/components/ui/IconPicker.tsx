import { useId, useMemo, useState } from "react";
import { CATEGORY_ICON_MAP, CATEGORY_ICON_NAMES } from "@/lib/icons";

interface IconPickerProps {
    /** Nome do ícone atualmente selecionado. */
    value: string;
    /** Chamado com o nome do ícone escolhido pelo usuário. */
    onChange: (iconName: string) => void;
    /** Rótulo acessível do campo de busca. */
    searchLabel?: string;
}

export default function IconPicker({ value, onChange, searchLabel = "Buscar ícone" }: IconPickerProps) {
    const [search, setSearch] = useState("");
    const searchId = useId();

    const filteredNames = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return CATEGORY_ICON_NAMES;
        return CATEGORY_ICON_NAMES.filter((name) => name.toLowerCase().includes(term));
    }, [search]);

    return (
        <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-[5px]">
                <label htmlFor={searchId} className="sr-only">
                    {searchLabel}
                </label>
                <input
                    id={searchId}
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={searchLabel}
                    className="h-[40px] rounded-(--radius-md) border border-solid border-(--color-border) px-3 bg-(--color-surface) focus:border-(--color-primary) outline-none transition-[border-color,box-shadow] duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-(--color-primary)"
                />
            </div>

            {filteredNames.length === 0 ? (
                <p className="text-sm text-(--color-muted)">Nenhum ícone encontrado para &quot;{search}&quot;.</p>
            ) : (
                <div role="radiogroup" aria-label="Ícones disponíveis" className="grid grid-cols-6 gap-2">
                    {filteredNames.map((name) => {
                        const Icon = CATEGORY_ICON_MAP[name];
                        const isSelected = name === value;

                        return (
                            <button
                                key={name}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                aria-label={name}
                                title={name}
                                onClick={() => onChange(name)}
                                className={`flex items-center justify-center min-w-11 min-h-11 w-11 h-11 rounded-(--radius-md) border border-solid transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) ${
                                    isSelected
                                        ? "border-(--color-primary) bg-(--color-primary)/10"
                                        : "border-(--color-border) bg-(--color-surface) hover:border-(--color-primary)/50"
                                }`}
                            >
                                <Icon
                                    aria-hidden="true"
                                    className={`w-5 h-5 ${isSelected ? "text-(--color-primary)" : "text-(--color-dark)"}`}
                                />
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
