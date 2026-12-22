import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import type { AdminUser } from "@/features/admin/types/admin";

interface AdminUsersListProps {
    users: AdminUser[];
    onToggleStatus: (user: AdminUser) => void;
    currentUserId?: string;
}

function StatusBadge({ active }: { active: boolean }) {
    return <Badge variant={active ? "success" : "danger"}>{active ? "Ativo" : "Bloqueado"}</Badge>;
}

/** O backend recusa (403) bloquear a própria conta ou outro ADMIN — essas linhas não têm ação de moderação. */
function canToggleStatus(user: AdminUser, currentUserId?: string): boolean {
    return user.role !== "ADMIN" && user.id !== currentUserId;
}

/**
 * Diferente das linhas de Transações, o botão de ação aqui fica SEMPRE
 * visível (sem `opacity-0 group-hover`): é uma ação sensível (bloquear
 * acesso de um usuário) que precisa ser operável sem depender de hover.
 */
function ToggleStatusButton({ user, onToggleStatus, className = "" }: { user: AdminUser; onToggleStatus: (user: AdminUser) => void; className?: string }) {
    return (
        <Button
            type="button"
            variant="secondary"
            tone={user.active ? "danger" : "success"}
            onClick={() => onToggleStatus(user)}
            className={className}
        >
            {user.active ? "Bloquear" : "Ativar"}
        </Button>
    );
}

export default function AdminUsersList({ users, onToggleStatus, currentUserId }: AdminUsersListProps) {
    return (
        <>
            {/* Desktop: tabela semântica */}
            <Card className="hidden lg:block overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-(--color-dark)/10">
                            <th scope="col" className="py-2 pr-4 text-sm text-(--color-muted) font-medium">Nome</th>
                            <th scope="col" className="py-2 pr-4 text-sm text-(--color-muted) font-medium">E-mail</th>
                            <th scope="col" className="py-2 pr-4 text-sm text-(--color-muted) font-medium">Status</th>
                            <th scope="col" className="py-2 pr-4 text-sm text-(--color-muted) font-medium">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((user) => (
                            <tr key={user.id} className="border-b border-(--color-dark)/5 last:border-0 hover:bg-(--color-background)/40">
                                <td className="py-3 pr-4">{user.name}</td>
                                <td className="py-3 pr-4">{user.email}</td>
                                <td className="py-3 pr-4">
                                    <StatusBadge active={user.active} />
                                </td>
                                <td className="py-3 pr-4">
                                    {canToggleStatus(user, currentUserId) && (
                                        <ToggleStatusButton user={user} onToggleStatus={onToggleStatus} />
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Card>

            {/* Mobile: cards empilhados */}
            <div className="flex flex-col gap-3 lg:hidden">
                {users.map((user) => (
                    <Card key={user.id} className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-3">
                            <span className="font-medium text-(--color-dark)">{user.name}</span>
                            <StatusBadge active={user.active} />
                        </div>
                        <span className="text-sm text-(--color-muted)">{user.email}</span>
                        {canToggleStatus(user, currentUserId) && (
                            <ToggleStatusButton user={user} onToggleStatus={onToggleStatus} className="w-full" />
                        )}
                    </Card>
                ))}
            </div>
        </>
    );
}
