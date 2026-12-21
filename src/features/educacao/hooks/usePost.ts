import { useCallback, useEffect, useState } from "react";
import { educacaoService } from "@/features/educacao/services/educacao.service";
import type { Post } from "@/features/educacao/types/post";

export function usePost(id: string | undefined) {
    const [data, setData] = useState<Post | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchPost = useCallback(async () => {
        if (!id) {
            setError("Artigo não encontrado.");
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        setError(null);
        try {
            const result = await educacaoService.getPostById(id);
            setData(result);
        } catch {
            setError("Não foi possível carregar este artigo no momento.");
        } finally {
            setIsLoading(false);
        }
    }, [id]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void fetchPost();
    }, [fetchPost]);

    return { data, isLoading, error, refetch: fetchPost };
}
