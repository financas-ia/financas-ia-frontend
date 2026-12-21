import { useCallback, useEffect, useState } from "react";
import { educacaoService } from "@/features/educacao/services/educacao.service";
import type { Post } from "@/features/educacao/types/post";

const PAGE_SIZE = 6;

export function usePosts() {
    const [page, setPage] = useState(1);
    const [data, setData] = useState<Post[]>([]);
    const [total, setTotal] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchPosts = useCallback(async (targetPage: number) => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await educacaoService.listPosts(targetPage, PAGE_SIZE);
            setData(result.data);
            setTotal(result.total);
        } catch {
            setError("Não foi possível carregar o conteúdo educativo no momento.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void fetchPosts(page);
    }, [fetchPosts, page]);

    return {
        data,
        page,
        setPage,
        pageSize: PAGE_SIZE,
        total,
        isLoading,
        error,
        refetch: () => fetchPosts(page),
    };
}
