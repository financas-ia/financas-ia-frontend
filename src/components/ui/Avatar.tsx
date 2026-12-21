interface AvatarProps {
    name: string;
    size?: "sm" | "md";
}

const sizeClasses: Record<"sm" | "md", string> = {
    sm: "w-8 h-8 text-sm",
    md: "w-10 h-10 text-base",
};

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "";
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    const first = parts[0].charAt(0);
    const last = parts[parts.length - 1].charAt(0);
    return `${first}${last}`.toUpperCase();
}

export default function Avatar({ name, size = "sm" }: AvatarProps) {
    return (
        <div
            className={`flex items-center justify-center shrink-0 rounded-(--radius-full) bg-(--color-primary) text-(--color-on-dark-surface) font-semibold ${sizeClasses[size]}`}
            aria-label={name}
            role="img"
        >
            {getInitials(name)}
        </div>
    );
}
