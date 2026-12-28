import { useState } from "react";
import { toast } from "react-toastify";
import { notifyError } from "@/lib/notify";
import ConfirmModal from "@/components/ui/ConfirmModal";
import AdminStatsCards from "@/features/admin/components/AdminStatsCards";
import AdminStatsSkeleton from "@/features/admin/components/AdminStatsSkeleton";
import AdminUsersFiltersBar from "@/features/admin/components/AdminUsersFiltersBar";
import AdminUsersList from "@/features/admin/components/AdminUsersList";
import AdminUsersSkeleton from "@/features/admin/components/AdminUsersSkeleton";
import AdminUsersEmptyState from "@/features/admin/components/AdminUsersEmptyState";
import AdminUsersFilteredEmptyState from "@/features/admin/components/AdminUsersFilteredEmptyState";
import AdminUsersErrorState from "@/features/admin/components/AdminUsersErrorState";
import AdminUsersPagination from "@/features/admin/components/AdminUsersPagination";
import { useAdminUsers } from "@/features/admin/hooks/useAdminUsers";
import { getCurrentUser } from "@/lib/auth";
import type { AdminUser } from "@/features/admin/types/admin";

export default function AdminPage() {
    const currentUserId = getCurrentUser()?.id;
    const {
        filters,
        updateFilters,
        clearFilters,
        hasActiveFilters,
        page,
        setPage,
        pageSize,
        data,
        total,
        totalUsers,
        stats,
        isLoading,
        error,
        refetch,
        toggleUserStatus,
        isAbsoluteEmpty,
    } = useAdminUsers();

    const [togglingUser, setTogglingUser] = useState<AdminUser | null>(null);
    const [isConfirming, setIsConfirming] = useState(false);

    const openToggleModal = (user: AdminUser) => {
        setTogglingUser(user);
    };

    const cancelToggle = () => {
        if (isConfirming) return;
        setTogglingUser(null);
    };

    const confirmToggle = async () => {
        if (!togglingUser) return;
        setIsConfirming(true);
        try {
            await toggleUserStatus(togglingUser);
            toast.success(togglingUser.active ? "Usuário bloqueado com sucesso!" : "Usuário ativado com sucesso!");
            setTogglingUser(null);
        } catch {
            notifyError("Não foi possível atualizar o status do usuário.");
        } finally {
            setIsConfirming(false);
        }
    };

    const renderContent = () => {
        if (isLoading) return <AdminUsersSkeleton />;
        if (error) return <AdminUsersErrorState onRetry={refetch} />;
        if (data.length === 0 && hasActiveFilters) {
            return <AdminUsersFilteredEmptyState onClearFilters={clearFilters} />;
        }
        if (isAbsoluteEmpty) {
            return <AdminUsersEmptyState />;
        }
        return (
            <>
                <AdminUsersList users={data} onToggleStatus={openToggleModal} currentUserId={currentUserId} />
                <AdminUsersPagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
            </>
        );
    };

    return (
        <div className="flex flex-col gap-6 p-4 md:p-8 max-w-5xl mx-auto w-full">
            <div>
                <h1 className="text-2xl font-medium text-(--color-dark)">Painel Admin</h1>
                <p className="text-sm text-(--color-muted)">Estatísticas agregadas e moderação de usuários</p>
            </div>

            {isLoading ? (
                <AdminStatsSkeleton />
            ) : error ? null : (
                <AdminStatsCards
                    totalUsers={totalUsers}
                    activeUsersLast30Days={stats?.activeUsersLast30Days ?? 0}
                />
            )}

            <AdminUsersFiltersBar
                filters={filters}
                hasActiveFilters={hasActiveFilters}
                onChange={updateFilters}
                onClear={clearFilters}
            />

            {renderContent()}

            <ConfirmModal
                isOpen={togglingUser !== null}
                title={togglingUser?.active ? "Bloquear usuário" : "Ativar usuário"}
                description={
                    togglingUser ? (
                        <>
                            Tem certeza que deseja {togglingUser.active ? "bloquear" : "ativar"} o usuário{" "}
                            <strong className="font-medium">{togglingUser.name}</strong>?
                        </>
                    ) : null
                }
                // TODO: ConfirmModal usa a cor --color-danger fixa no botão de confirmar.
                // Para "Ativar" isso é uma pequena inconsistência semântica aceita neste
                // MVP (botão de confirmação em vermelho mesmo para uma ação não destrutiva).
                // Revisitar quando o componente ganhar suporte a tom de confirmação.
                confirmLabel={togglingUser?.active ? "Bloquear" : "Ativar"}
                confirmingLabel={togglingUser?.active ? "Bloqueando..." : "Ativando..."}
                isConfirming={isConfirming}
                onConfirm={confirmToggle}
                onCancel={cancelToggle}
            />
        </div>
    );
}
