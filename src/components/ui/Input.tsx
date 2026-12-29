import hidePassIcon from "@/features/auth/assets/hidePassIcon.svg";
import viewPassIcon from "@/features/auth/assets/viewPassIcon.svg";
import React from "react";
import { X } from "lucide-react";

/**
 * Padrão de erro de validação inline por campo.
 *
 * Quando a prop `error` recebe uma string não vazia, o `Input`:
 * - aplica um contorno usando o token `--color-danger`;
 * - exibe a mensagem de erro em texto pequeno abaixo do campo;
 * - define `aria-invalid="true"` e associa a mensagem via `aria-describedby`.
 *
 * Contrato esperado do hook de formulário: expor um estado
 * `errors: Record<string, string>` (uma chave por `name` de campo) e passar
 * `error={errors.nomeDoCampo}` para o `Input` correspondente. Erros de API
 * (ex. credenciais inválidas) continuam via toast; erros de validação de um
 * campo específico (ex. senha divergente, nome de categoria duplicado, valor
 * negativo, data fora do mês) devem usar este padrão `error`.
 */
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    icon?: string;
    onTogglePassword?: () => void;
    showPassword?: boolean;
    error?: string;
    /** Em campos de busca, mostra o botão de limpar enquanto há texto. */
    onClear?: () => void;
    /** Classes aplicadas ao wrapper externo, para sobrescrever o `max-w-[400px]` padrão em contextos de grid/flex (ex. filtros). */
    wrapperClassName?: string;
}

/**
 * Ícones de campo passados via `icon` são SVGs estáticos com traço escuro
 * fixo, pensados só para o tema claro. `dark:invert` inverte as cores no
 * tema escuro (traço escuro -> claro), mantendo transparente o resto do SVG
 * (fill="none"), sem precisar de uma variante de arquivo por tema.
 */
const FIELD_ICON_CLASSNAME = "dark:invert";

export default function Input({ id, name, label, icon, onTogglePassword, showPassword, error, onClear, wrapperClassName, ...props }: InputProps) {
    const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
    const generatedId = React.useId();
    const inputId = id ?? name ?? generatedId;
    const fileHintId = `${inputId}-hint`;
    const errorId = `${inputId}-error`;
    const hasError = Boolean(error);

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
        <div className={wrapperClassName ?? "flex flex-col gap-[5px] w-full max-w-[400px]"}>
            <label htmlFor={inputId} className="text-base text-(--color-dark)">{label}</label>
            {props.type === 'file' ? (
                <label htmlFor={inputId} className={`relative flex items-center w-full h-[40px] rounded-(--radius-md) border border-solid border-(--color-border) bg-(--color-surface) cursor-pointer overflow-hidden hover:border-(--color-primary) transition-[border-color,box-shadow] duration-200 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-(--color-primary) focus-within:border-(--color-primary)`}>

                    {previewUrl ? (
                        <img src={previewUrl} alt="Preview" className="absolute left-3 w-[25px] h-[25px] rounded-sm object-cover border border-(--color-border)" />
                    ) : icon && (
                        <img src={icon} alt="Icone" className={`absolute left-3 w-[20px] h-[20px] opacity-60 ${FIELD_ICON_CLASSNAME}`} />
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
                {icon && <img src={icon} alt="Icone" className={`absolute left-3 w-[20px] h-[20px] ${FIELD_ICON_CLASSNAME}`} />}
                <input
                    id={inputId}
                    name={name}
                    aria-invalid={hasError || undefined}
                    aria-describedby={hasError ? errorId : undefined}
                    className={`w-full h-[40px] rounded-(--radius-md) border border-solid px-3 bg-(--color-surface) ${icon ? 'pl-10' : 'pl-3'} outline-none transition-[border-color,box-shadow] duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 ${hasError ? 'border-(--color-danger-text) focus:border-(--color-danger-text) focus-visible:ring-(--color-danger-text)' : 'border-(--color-border) focus:border-(--color-primary) focus-visible:ring-(--color-primary)'}`}
                    {...props}
                />
                {onClear && props.value && (
                    <button
                        type="button"
                        onClick={() => {
                            onClear();
                            document.getElementById(inputId)?.focus();
                        }}
                        aria-label="Limpar busca"
                        className="absolute right-1 flex size-8 items-center justify-center rounded-(--radius-sm) text-(--color-muted) hover:text-(--color-dark) focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary)"
                    >
                        <X size={16} aria-hidden="true" />
                    </button>
                )}
                {onTogglePassword && (
                    <button
                        type="button"
                        onClick={onTogglePassword}
                        aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                        className="absolute right-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
                    >
                        <img
                            src={showPassword ? hidePassIcon : viewPassIcon}
                            alt=""
                            aria-hidden="true"
                            className={`w-[20px] h-[20px] ${FIELD_ICON_CLASSNAME}`}
                        />
                    </button>
                )}
            </div>
            )}
            {hasError && (
                <span id={errorId} role="alert" className="text-sm text-(--color-danger-text)">
                    {error}
                </span>
            )}
        </div>
    );
}
