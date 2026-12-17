interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary';
    size?: 'sm' | 'md';
    icon?: string;
}

export default function Button({ variant = 'primary', icon, size='sm', className = '', ...props }: ButtonProps) {
    const sizeClasses = size === 'sm' ? 'px-3 py-2' : 'px-4 py-5';
    const baseClasses = ' flex justify-center items-center gap-[10px] h-[28px] rounded-(--radius-md) p-3 cursor-pointer transition-colors duration-300 ease-in-out hover:opacity-80 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)';
    const variantClasses = variant === 'primary' ? 'bg-(--color-secondary) text-(--color-background)' : 'bg-(--color-background) text-(--color-dark) shadow-[0px_0px_4px_rgba(0,0,0,0.25)]';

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
