import { useCallback, useEffect, useState } from "react";

/**
 * Busca com estado de carregamento e erro. `fetcher` precisa ser estável; ao mudar,
 * busca de novo, mantendo o dado anterior na tela até a resposta chegar.
 */
export function useRemote<T>(fetcher: () => Promise<T>) {
    const [attempt, setAttempt] = useState(0);
    const [result, setResult] = useState<{ fetcher: () => Promise<T>; attempt: number; failed: boolean }>();
    const [data, setData] = useState<T | null>(null);

    useEffect(() => {
        let active = true;
        fetcher().then(
            (value) => {
                if (!active) return;
                setData(value);
                setResult({ fetcher, attempt, failed: false });
            },
            () => {
                if (active) setResult({ fetcher, attempt, failed: true });
            },
        );
        return () => {
            active = false;
        };
    }, [fetcher, attempt]);

    const retry = useCallback(() => setAttempt((n) => n + 1), []);
    const isLoading = result?.fetcher !== fetcher || result.attempt !== attempt;

    return { data, isLoading, failed: !isLoading && result.failed, retry };
}
