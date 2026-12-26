import { toast } from "react-toastify";

// O plano gratuito do servidor o adormece após 15 min sem tráfego, e a subida já
// levou cerca de 4 min. Nesse caso vale esperar mais e avisar o motivo.
const IDLE_LIMIT_MS = 10 * 60_000;
export const WAKE_TIMEOUT_MS = 5 * 60_000;
const NOTICE_DELAY_MS = 5_000;
const NOTICE_ID = "server-wake";

let lastResponseAt = 0;
let waiting = 0;

export function mightBeAsleep(): boolean {
    return Date.now() - lastResponseAt > IDLE_LIMIT_MS;
}

export function markServerAwake(): void {
    lastResponseAt = Date.now();
    toast.dismiss(NOTICE_ID);
}

/** Avisa se a resposta demorar; a função devolvida encerra o acompanhamento. */
export function watchRequest(): () => void {
    waiting += 1;
    const timer = setTimeout(() => {
        if (!mightBeAsleep()) return;
        toast.info("O servidor está iniciando. A primeira resposta pode levar alguns minutos.", {
            toastId: NOTICE_ID,
            autoClose: false,
        });
    }, NOTICE_DELAY_MS);

    return () => {
        clearTimeout(timer);
        waiting -= 1;
        if (waiting === 0) toast.dismiss(NOTICE_ID);
    };
}

/** Começa a acordar o servidor já na abertura do app, antes do primeiro envio. */
export function wakeServer(baseUrl: string): void {
    // `no-cors`: a resposta não é lida; basta a requisição chegar.
    void fetch(`${baseUrl}/actuator/health/liveness`, { mode: "no-cors" }).catch(() => undefined);
}
