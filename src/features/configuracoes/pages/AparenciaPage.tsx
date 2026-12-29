import { Moon, Sun } from "lucide-react";
import Card from "@/components/ui/Card";
import { useTheme } from "@/hooks/useTheme";

const OPTIONS = [
    { value: "light", label: "Claro", icon: Sun },
    { value: "dark", label: "Escuro", icon: Moon },
] as const;

export default function AparenciaPage() {
    const { theme, setTheme } = useTheme();

    return (
        <Card>
            <fieldset className="flex flex-col gap-(--space-form-gap)">
                <legend className="text-lg font-medium text-(--color-dark)">Tema</legend>
                <p className="text-sm text-(--color-muted)">A escolha fica salva neste navegador.</p>
                <div className="grid grid-cols-2 gap-3">
                    {OPTIONS.map(({ value, label, icon: Icon }) => (
                        <label
                            key={value}
                            className={`flex cursor-pointer items-center gap-2 rounded-(--radius-md) border p-3 text-sm text-(--color-dark) has-focus-visible:outline has-focus-visible:outline-2 has-focus-visible:outline-(--color-primary) ${
                                theme === value ? "border-(--color-primary) bg-(--color-primary)/15" : "border-(--color-border)"
                            }`}
                        >
                            <input
                                type="radio"
                                name="theme"
                                value={value}
                                checked={theme === value}
                                onChange={() => setTheme(value)}
                                className="size-4 shrink-0 appearance-none rounded-(--radius-full) border border-(--color-border-strong) checked:border-[5px] checked:border-(--color-primary)"
                            />
                            <Icon size={18} aria-hidden="true" />
                            {label}
                        </label>
                    ))}
                </div>
            </fieldset>
        </Card>
    );
}
