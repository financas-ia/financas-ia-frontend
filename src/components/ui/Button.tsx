interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary';
    size?: 'sm' | 'md';
    icon?: string;
    tone?: 'success' | 'danger';
}

const toneActiveClasses: Record<'success' | 'danger', string> = {
    success: 'bg-(--color-success)/15 text-(--color-success-text)',
    danger: 'bg-(--color-danger)/15 text-(--color-danger-text)',
};

export default function Button({ variant = 'primary', icon, size='sm', tone, className = '', ...props }: ButtonProps) {
    const sizeClasses = size === 'sm' ? 'px-3 py-2' : 'px-4 py-5';
    const baseClasses = ' flex justify-center items-center gap-[10px] min-h-11 md:min-h-0 md:h-[28px] rounded-(--radius-md) p-3 cursor-pointer transition-colors duration-300 ease-in-out hover:opacity-80 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) disabled:opacity-50 disabled:cursor-not-allowed';
    const variantClasses =
        tone
            ? toneActiveClasses[tone]
            : variant === 'primary'
                ? 'bg-(--color-primary) text-(--color-background) shadow-(--shadow-sm)'
                : 'bg-(--color-background) text-(--color-dark) shadow-(--shadow-sm) hover:shadow-(--shadow-md)';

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
