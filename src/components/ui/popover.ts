/** Visual comum dos painéis flutuantes; zera o estilo padrão de `popover`. */
export const POPOVER_CLASS =
    "fixed inset-auto m-0 rounded-(--radius-md) border border-(--color-border-strong) bg-(--color-surface) p-2 text-(--color-dark) shadow-(--shadow-lg)";

export const POPOVER_BUTTON =
    "flex min-h-11 min-w-11 md:min-h-9 md:min-w-9 items-center justify-center rounded-(--radius-md) focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary) disabled:cursor-not-allowed disabled:opacity-40 hover:enabled:bg-(--color-background)";

export const FIELD_CLASS =
    "h-[40px] rounded-(--radius-md) border border-solid bg-(--color-surface) outline-none transition-[border-color,box-shadow] duration-200";

export const fieldBorder = (hasError: boolean) =>
    hasError
        ? "border-(--color-danger-text) focus-within:ring-2 focus-within:ring-(--color-danger-text)"
        : "border-(--color-border) focus-within:border-(--color-primary) focus-within:ring-2 focus-within:ring-(--color-primary)";
