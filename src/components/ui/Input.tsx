import hidePassIcon from "@/features/auth/assets/hidePassIcon.svg";
import viewPassIcon from "@/features/auth/assets/viewPassIcon.svg";
import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    icon?: string;
    onTogglePassword?: () => void;
    showPassword?: boolean;
}

export default function Input({ id, name, label, icon, onTogglePassword, showPassword, ...props }: InputProps) {
    const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
    const generatedId = React.useId();
    const inputId = id ?? name ?? generatedId;
    const fileHintId = `${inputId}-hint`;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setPreviewUrl(URL.createObjectURL(file));
        } else {
            setPreviewUrl(null);
        }

        if (props.onChange) {
            props.onChange(e);
        }
    };

    return (
        <div className="flex flex-col gap-[5px] w-full max-w-[400px]">
            <label htmlFor={inputId} className="text-base text-(--color-dark)">{label}</label>
            {props.type === 'file' ? (
                <label htmlFor={inputId} className={`relative flex items-center w-full h-[40px] rounded-(--radius-md) border border-solid border-(--color-dark)/20 bg-(--color-surface) cursor-pointer overflow-hidden hover:border-(--color-primary) transition-colors focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-(--color-primary) focus-within:border-(--color-primary)`}>

                    {previewUrl ? (
                        <img src={previewUrl} alt="Preview" className="absolute left-3 w-[25px] h-[25px] rounded-sm object-cover border border-(--color-dark)/20" />
                    ) : icon && (
                        <img src={icon} alt="Icone" className="absolute left-3 w-[20px] h-[20px] opacity-60" />
                    )}

                    <span id={fileHintId} className={`text-(--color-muted) text-sm truncate ${icon || previewUrl ? 'pl-10' : 'pl-3'}`}>
                        {previewUrl ? "Foto selecionada (clique para trocar)" : (props.placeholder || "Nenhum arquivo...")}
                    </span>

                    <input
                        {...props}
                        id={inputId}
                        name={name}
                        type="file"
                        className="hidden"
                        aria-describedby={fileHintId}
                        onChange={handleFileChange}
                    />
                </label>
            ) : (
            <div className="relative flex items-center">
                {icon && <img src={icon} alt="Icone" className="absolute left-3 w-[20px] h-[20px]" />}
                <input
                    id={inputId}
                    name={name}
                    className={`w-full h-[40px] rounded-(--radius-md) border-solid border-(--color-dark)/20 px-3 bg-(--color-surface) ${icon ? 'pl-10' : 'pl-3'} focus:border-(--color-primary) outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-(--color-primary)`}
                    {...props}
                />
                {onTogglePassword && (
                    <button
                        type="button"
                        onClick={onTogglePassword}
                        aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                        className="absolute right-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
                    >
                        <img src={showPassword ? hidePassIcon : viewPassIcon} alt="" aria-hidden="true" className="w-[20px] h-[20px]" />
                    </button>
                )}
            </div>
            )}
        </div>
    );
}
