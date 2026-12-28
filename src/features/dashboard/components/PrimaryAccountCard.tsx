import { useNavigate } from "react-router-dom";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";
import { maskAccountNumber } from "@/features/orcamentos/utils/accountCard";
import AccountsSkeleton from "@/features/orcamentos/components/AccountsSkeleton";
import { useAccounts } from "@/features/orcamentos/hooks/useAccounts";
import { splitAccounts } from "@/features/orcamentos/utils/accounts";

export default function PrimaryAccountCard() {
    const { accounts, isLoading, error } = useAccounts();
    const navigate = useNavigate();
    const primary = splitAccounts(accounts).active[0];

    return (
        <Card className="flex flex-col gap-3">
            <h2 className="text-lg font-medium text-(--color-dark)">Minha conta</h2>

            {isLoading ? (
                <div className="max-h-[200px] overflow-hidden">
                    <AccountsSkeleton />
                </div>
            ) : error ? (
                <p className="text-sm text-(--color-muted)">Não foi possível carregar sua conta.</p>
            ) : !primary ? (
                <>
                    <p className="text-sm text-(--color-muted)">
                        {accounts.length === 0
                            ? "Você ainda não conectou nenhuma conta bancária."
                            : "Nenhuma conta ativa no momento."}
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
                    <div className="flex flex-col gap-1">
                        <span className="text-sm text-(--color-muted)">
                            {/* Em cartão, o valor informado é o da fatura. */}
                            {primary.type === "CREDIT" ? "Fatura atual" : "Saldo"}
                        </span>
                        <span className="text-xl font-medium text-(--color-dark) wrap-anywhere">
                            {formatCurrencyBRL(primary.balance)}
                        </span>
                        <span className="text-xs text-(--color-muted)">
                            {primary.institutionName} · {maskAccountNumber(primary.number)}
                        </span>
                    </div>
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
