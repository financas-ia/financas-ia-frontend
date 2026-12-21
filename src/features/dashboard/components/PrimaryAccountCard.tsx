import { useNavigate } from "react-router-dom";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import AccountCard from "@/features/orcamentos/components/AccountCard";
import AccountsSkeleton from "@/features/orcamentos/components/AccountsSkeleton";
import { useAccounts } from "@/features/orcamentos/hooks/useAccounts";
import { getCurrentUser } from "@/lib/auth";

export default function PrimaryAccountCard() {
    const { accounts, isLoading, error } = useAccounts();
    const navigate = useNavigate();
    const holderName = getCurrentUser()?.name ?? "—";

    return (
        <Card className="flex flex-col gap-3">
            <h2 className="text-lg font-medium text-(--color-dark)">Minha conta</h2>

            {isLoading ? (
                <div className="max-h-[200px] overflow-hidden">
                    <AccountsSkeleton />
                </div>
            ) : error ? (
                <p className="text-sm text-(--color-muted)">Não foi possível carregar sua conta.</p>
            ) : accounts.length === 0 ? (
                <>
                    <p className="text-sm text-(--color-muted)">
                        Você ainda não conectou nenhuma conta bancária.
                    </p>
                    <Button
                        type="button"
                        variant="secondary"
                        className="self-start"
                        onClick={() => navigate("/orcamentos")}
                    >
                        Ver minhas contas
                    </Button>
                </>
            ) : (
                <>
                    <AccountCard account={accounts[0]} holderName={holderName} />
                    <Button
                        type="button"
                        variant="secondary"
                        className="self-start"
                        onClick={() => navigate("/orcamentos")}
                    >
                        Ver minhas contas
                    </Button>
                </>
            )}
        </Card>
    );
}
