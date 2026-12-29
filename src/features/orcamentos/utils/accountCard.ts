// A API de contas não retorna uma cor associada à conta, então derivamos um
// gradiente de forma determinística a partir do identificador da conta: a
// mesma conta sempre recebe o mesmo gradiente, e a distribuição entre as
// contas tende a variar visualmente.
const GRADIENTS = [
    "from-violet-600 to-indigo-900",
    "from-emerald-700 to-teal-800",
    "from-rose-700 to-pink-800",
    "from-amber-700 to-orange-800",
    "from-sky-700 to-blue-800",
    "from-fuchsia-600 to-purple-900",
];

/** Hash simples (djb2) de uma string, usado só para escolher um gradiente. */
function hashString(value: string): number {
    let hash = 5381;
    for (let i = 0; i < value.length; i++) {
        hash = (hash * 33) ^ value.charCodeAt(i);
    }
    return Math.abs(hash);
}

/** Classes Tailwind de gradiente (`from-... to-...`) escolhidas por hash do id da conta. */
export function getAccountGradient(accountKey: string): string {
    const index = hashString(accountKey) % GRADIENTS.length;
    return GRADIENTS[index];
}

/**
 * Mascara o número da conta exibindo apenas os últimos 4 caracteres.
 *
 * Suposição: não há confirmação do formato real de `account.number` vindo da
 * API (pode já incluir separadores, prefixos de agência, etc). Tratamos como
 * uma string crua e preservamos só a cauda, prefixando com `****`.
 */
export function maskAccountNumber(number: string | null | undefined): string {
    if (!number) return "**** ****";
    const digitsOnly = number.replace(/\D/g, "");
    const tail = (digitsOnly || number).slice(-4);
    return `**** ${tail}`;
}

/**
 * Rótulo e valor do saldo de uma conta. Em cartão, o saldo é a fatura em aberto: negativo quer dizer
 * que há crédito a favor, e é mostrado sem o sinal.
 */
export function balanceView(account: { type: string; balance: number; active?: boolean }) {
    const isInactive = account.active === false;
    if (account.type !== "CREDIT") {
        return { label: isInactive ? "Último saldo" : "Saldo", value: account.balance };
    }
    if (account.balance < 0) {
        return { label: isInactive ? "Último crédito na fatura" : "Crédito na fatura", value: -account.balance };
    }
    return { label: isInactive ? "Última fatura" : "Fatura atual", value: account.balance };
}
