interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary';
    size?: 'sm' | 'md';
    icon?: string;
    tone?: 'success' | 'danger';
}

const toneActiveClasses: Record<'success' | 'danger', string> = {
    success: 'bg-(--color-success)/15 text-(--color-success)',
    danger: 'bg-(--color-danger)/15 text-(--color-danger)',
};

export default function Button({ variant = 'primary', icon, size='sm', tone, className = '', ...props }: ButtonProps) {
    const sizeClasses = size === 'sm' ? 'px-3 py-2' : 'px-4 py-5';
    const baseClasses = ' flex justify-center items-center gap-[10px] min-h-11 md:min-h-0 md:h-[28px] rounded-(--radius-md) p-3 cursor-pointer transition-colors duration-300 ease-in-out hover:opacity-80 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)';
    const variantClasses =
        tone && variant === 'primary'
            ? toneActiveClasses[tone]
            : variant === 'primary'
                ? 'bg-(--color-secondary) text-(--color-background)'
                : 'bg-(--color-background) text-(--color-dark) shadow-[0px_0px_4px_rgba(0,0,0,0.25)]';

    return (
        <>
        <button className={`${baseClasses} ${variantClasses} ${sizeClasses} ${className}`} {...props}>
            {icon && (
            <img src={icon} alt="Logo" className="w-[24px] h-[24px]" />
            )}
            {props.children}
        </button>
        </>
    );
}
