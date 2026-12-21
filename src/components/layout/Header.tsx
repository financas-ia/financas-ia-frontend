import { LogOut } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import type { AuthUser } from "@/lib/auth";

interface HeaderProps {
    user: AuthUser | null;
    onLogout: () => void;
}

export default function Header({ user, onLogout }: HeaderProps) {
    return (
        <header className="flex items-center justify-end gap-4 h-16 px-6 bg-(--color-secondary) text-(--color-background) shrink-0">
            {user && (
                <div className="hidden sm:flex items-center gap-2">
                    <div className="text-right leading-tight">
                        <p className="text-sm font-medium">{user.name}</p>
                        <p className="text-xs text-(--color-light)">{user.email}</p>
                    </div>
                    <Avatar name={user.name} size="sm" />
                </div>
            )}
            <button
                type="button"
                onClick={onLogout}
                aria-label="Sair"
                title="Sair"
                className="flex items-center justify-center w-9 h-9 rounded-(--radius-md) hover:bg-(--color-light)/10 transition-colors duration-150 cursor-pointer"
            >
                <LogOut size={20} />
            </button>
        </header>
    );
}
