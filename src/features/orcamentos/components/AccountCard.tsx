import { CreditCard } from "lucide-react";
import { formatCurrencyBRL } from "@/features/transacoes/utils/format";
import { getAccountGradient, maskAccountNumber } from "@/features/orcamentos/utils/accountCard";
import type { AccountResponseDTO } from "@/features/orcamentos/types/account";

interface AccountCardProps {
    account: AccountResponseDTO;
    holderName: string;
}

export default function AccountCard({ account, holderName }: AccountCardProps) {
    // Em cartão, o valor informado é o da fatura, não um saldo disponível.
    const isCreditCard = account.type === "CREDIT";
    const isInactive = account.active === false;
    // Conta inativa fica neutra: o valor é o último recebido, não o atual.
    const gradient = isInactive
        ? "from-neutral-600 to-neutral-700"
        : getAccountGradient(account.id || account.pluggyAcountId || account.name);
    const balanceLabel = isCreditCard
        ? isInactive ? "Última fatura" : "Fatura atual"
        : isInactive ? "Último saldo" : "Saldo";

    return (
        <div
            className={`flex flex-col justify-between gap-6 rounded-(--radius-md) p-5 min-h-[180px] text-white bg-gradient-to-br ${gradient} shadow-[0px_4px_12px_rgba(0,0,0,0.2)]`}
        >
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-xs uppercase tracking-wide text-white/70">{balanceLabel}</p>
                    <p className="text-2xl font-medium">{formatCurrencyBRL(account.balance)}</p>
                </div>
                {isInactive ? (
                    <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-medium">Inativa</span>
                ) : (
                    <CreditCard className="w-8 h-8 text-white/80" aria-hidden="true" />
                )}
            </div>

            <div className="flex flex-col gap-1">
                <p className="text-xs uppercase tracking-wide text-white/70">Titular</p>
                <p className="text-sm font-medium truncate">{holderName}</p>
            </div>

            <div className="flex items-end justify-between gap-2">
                <div className="flex flex-col gap-1 min-w-0">
                    <p className="text-xs uppercase tracking-wide text-white/70">{isCreditCard ? "Cartão de crédito" : "Banco"}</p>
                    <p className="text-sm font-medium truncate">{account.institutionName}</p>
                </div>
                <p className="text-sm font-mono text-white/80 shrink-0">{maskAccountNumber(account.number)}</p>
            </div>
        </div>
    );
}
