import { useCallback, useEffect, useMemo, useState } from "react";
import { adminService } from "@/features/admin/services/admin.service";
import type { AdminStats, AdminUser } from "@/features/admin/types/admin";

const PAGE_SIZE = 6;

export interface AdminUsersFiltersState {
    search: string;
}

const EMPTY_FILTERS: AdminUsersFiltersState = { search: "" };

function matchesSearch(user: AdminUser, search: string): boolean {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return user.name.toLowerCase().includes(term) || user.email.toLowerCase().includes(term);
}

export function useAdminUsers() {
    const [filters, setFilters] = useState<AdminUsersFiltersState>(EMPTY_FILTERS);
    const [page, setPage] = useState(1);
    const [allUsers, setAllUsers] = useState<AdminUser[]>([]);
    const [totalUsers, setTotalUsers] = useState(0);
    const [stats, setStats] = useState<Pick<AdminStats, "activeUsersLast30Days"> | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchAll = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const [usersResult, statsResult] = await Promise.all([adminService.getUsers(), adminService.getStats()]);
            setAllUsers(usersResult.users);
            setTotalUsers(usersResult.total);
            setStats(statsResult);
        } catch {
            setError("Não foi possível carregar os dados do painel admin.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void fetchAll();
    }, [fetchAll]);

    const hasActiveFilters = Boolean(filters.search);

    const filteredUsers = useMemo(
        () => allUsers.filter((user) => matchesSearch(user, filters.search)),
        [allUsers, filters.search]
    );

    const total = filteredUsers.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);
    const data = useMemo(() => {
        const start = (safePage - 1) * PAGE_SIZE;
        return filteredUsers.slice(start, start + PAGE_SIZE);
    }, [filteredUsers, safePage]);

    const updateFilters = (patch: Partial<AdminUsersFiltersState>) => {
        setFilters((prev) => ({ ...prev, ...patch }));
        setPage(1);
    };

    const clearFilters = () => {
        setFilters(EMPTY_FILTERS);
        setPage(1);
    };

    const toggleUserStatus = async (user: AdminUser) => {
        const nextActive = !user.active;
        await adminService.toggleUserStatus(user.id, nextActive);
        setAllUsers((prev) =>
            prev.map((item) =>
                item.id === user.id ? { ...item, active: nextActive, status: nextActive ? "ACTIVE" : "BLOCKED" } : item
            )
        );
    };

    return {
        filters,
        updateFilters,
        clearFilters,
        hasActiveFilters,
        page: safePage,
        setPage,
        pageSize: PAGE_SIZE,
        data,
        total,
        totalUsers,
        stats,
        isLoading,
        error,
        refetch: fetchAll,
        toggleUserStatus,
        isAbsoluteEmpty: !isLoading && !error && allUsers.length === 0,
    };
}
