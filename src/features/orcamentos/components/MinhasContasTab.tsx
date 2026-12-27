import { useAccounts } from "@/features/orcamentos/hooks/useAccounts";
import AccountCard from "@/features/orcamentos/components/AccountCard";
import AccountsSkeleton from "@/features/orcamentos/components/AccountsSkeleton";
import AccountsErrorState from "@/features/orcamentos/components/AccountsErrorState";
import AccountsEmptyState from "@/features/orcamentos/components/AccountsEmptyState";
import ConnectAccountButton from "@/features/orcamentos/components/ConnectAccountButton";
import { splitAccounts } from "@/features/orcamentos/utils/accounts";
import { getCurrentUser } from "@/lib/auth";

export default function MinhasContasTab() {
    const { accounts, isLoading, error, refetch } = useAccounts();
    const holderName = getCurrentUser()?.name ?? "—";

    if (isLoading) return <AccountsSkeleton />;
    if (error) return <AccountsErrorState onRetry={refetch} />;
    if (accounts.length === 0) return <AccountsEmptyState onConnected={refetch} />;

    const { active, inactive } = splitAccounts(accounts);
    const renderGrid = (items: typeof accounts) => (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((account) => (
                <AccountCard key={account.id} account={account} holderName={holderName} />
            ))}
        </div>
    );

    return (
        <div className="flex flex-col gap-4">
            <div className="flex justify-end">
                <ConnectAccountButton onConnected={refetch} variant="secondary" />
            </div>
            {active.length > 0 && renderGrid(active)}
            {inactive.length > 0 && (
                <section className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-lg font-medium text-(--color-dark)">Contas inativas</h2>
                        <p className="text-sm text-(--color-muted)">
                            Não são mais atualizadas. O histórico de lançamentos é mantido.
                        </p>
                    </div>
                    {renderGrid(inactive)}
                </section>
            )}
        </div>
    );
}
