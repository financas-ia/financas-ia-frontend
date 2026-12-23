import React from "react";
import { ImagePlus } from "lucide-react";

export interface ProfilePhotoFieldProps {
    name: string;
    file: File | null;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export default function ProfilePhotoField({ name, file, onChange }: ProfilePhotoFieldProps) {
    const inputId = React.useId();
    const previewUrl = React.useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

    React.useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    return (
        <label
            htmlFor={inputId}
            className="group flex cursor-pointer items-center gap-4 rounded-(--radius-md) border border-dashed border-(--color-border-strong) bg-(--color-field) p-3 transition-colors hover:border-(--color-primary) hover:bg-(--color-primary-soft) focus-within:border-(--color-primary) focus-within:shadow-(--shadow-focus-ring)"
        >
            <input
                id={inputId}
                name={name}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={onChange}
            />
            <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-(--radius-full) bg-(--color-surface-sunken) text-(--color-muted) group-hover:text-(--color-primary)">
                {previewUrl ? (
                    <img src={previewUrl} alt="Prévia da foto de perfil" className="size-full object-cover" />
                ) : (
                    <ImagePlus size={22} aria-hidden />
                )}
            </span>
            <span className="flex flex-col">
                <span className="text-sm font-medium text-(--color-dark)">Foto de perfil (opcional)</span>
                <span className="text-sm text-(--color-muted)">
                    {file ? "Clique para trocar" : "PNG ou JPG · clique para escolher"}
                </span>
            </span>
        </label>
    );
}
