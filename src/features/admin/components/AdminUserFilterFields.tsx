import { Search } from "lucide-react";
import type { AdminUsersFiltersState } from "@/features/admin/hooks/useAdminUsers";

interface AdminUserFilterFieldsProps {
    filters: AdminUsersFiltersState;
    onChange: (patch: Partial<AdminUsersFiltersState>) => void;
}

export default function AdminUserFilterFields({ filters, onChange }: AdminUserFilterFieldsProps) {
    return (
        <div className="flex-1 min-w-[200px]">
            <div className="flex flex-col gap-[5px] w-full">
                <label htmlFor="admin-user-search" className="text-base text-(--color-dark)">
                    Nome ou e-mail
                </label>
                <div className="relative flex items-center">
                    <Search className="absolute left-3 w-[18px] h-[18px] text-(--color-muted)" aria-hidden="true" />
                    <input
                        id="admin-user-search"
                        type="text"
                        value={filters.search}
                        onChange={(e) => onChange({ search: e.target.value })}
                        placeholder="Buscar por nome ou e-mail"
                        className="w-full h-[40px] rounded-(--radius-md) border-solid border-(--color-dark)/20 pl-10 pr-3 bg-(--color-surface) outline-none focus:border-(--color-primary) focus:ring-1 focus:ring-(--color-primary)"
                    />
                </div>
            </div>
        </div>
    );
}
