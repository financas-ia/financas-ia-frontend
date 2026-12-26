/**
 * Estado do 2FA conhecido pelo navegador. A API não informa se o 2FA está
 * ativo: quem revela é o próprio login (pediu código ou não) e as ações de
 * ativar/desativar.
 */
const STATUS_PREFIX = "@PredictIA:2fa:";
const DISMISSED_PREFIX = "@PredictIA:2faInviteDismissed:";

type Listener = () => void;
const listeners = new Set<Listener>();

function notify() {
    listeners.forEach((listener) => listener());
}

export function subscribeToTwoFactor(listener: Listener): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

/** `null` quando ainda não se sabe (sessão aberta antes desta informação ser guardada). */
export function getTwoFactorStatus(userId: string): boolean | null {
    const value = localStorage.getItem(STATUS_PREFIX + userId);
    return value === null ? null : value === "true";
}

export function setTwoFactorStatus(userId: string, enabled: boolean): void {
    localStorage.setItem(STATUS_PREFIX + userId, String(enabled));
    notify();
}

export function isInviteDismissed(userId: string): boolean {
    return localStorage.getItem(DISMISSED_PREFIX + userId) === "true";
}

export function dismissInvite(userId: string): void {
    localStorage.setItem(DISMISSED_PREFIX + userId, "true");
    notify();
}

/** O convite aparece só para quem sabidamente está sem 2FA e ainda não o dispensou. */
export function shouldInvite(userId: string): boolean {
    return getTwoFactorStatus(userId) === false && !isInviteDismissed(userId);
}
