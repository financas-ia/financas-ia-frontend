import type { AccountResponseDTO } from "@/features/orcamentos/types/account";

/** Separa as contas que seguem atualizadas das que o backend marcou como inativas. */
export function splitAccounts(accounts: AccountResponseDTO[]) {
    // Só `false` conta como inativa: uma resposta sem o campo não pode sumir com a conta.
    return {
        active: accounts.filter((account) => account.active !== false),
        inactive: accounts.filter((account) => account.active === false),
    };
}
