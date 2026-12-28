import PostCard from "@/features/educacao/components/PostCard";
import EducacaoSkeleton from "@/features/educacao/components/EducacaoSkeleton";
import EducacaoEmptyState from "@/features/educacao/components/EducacaoEmptyState";
import EducacaoErrorState from "@/features/educacao/components/EducacaoErrorState";
import EducacaoPagination from "@/features/educacao/components/EducacaoPagination";
import { usePosts } from "@/features/educacao/hooks/usePosts";

export default function EducacaoPage() {
    const { data, page, setPage, pageSize, total, isLoading, error, refetch } = usePosts();

    const renderContent = () => {
        if (isLoading) return <EducacaoSkeleton />;
        if (error) return <EducacaoErrorState onRetry={refetch} />;
        if (data.length === 0) return <EducacaoEmptyState />;

        return (
            <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                    {data.map((post) => (
                        <PostCard key={post.id} post={post} />
                    ))}
                </div>
                <EducacaoPagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
            </>
        );
    };

    return (
        <div className="flex flex-col gap-6 p-4 md:p-8 max-w-5xl mx-auto w-full">
            <div>
                <h1 className="text-2xl font-medium text-(--color-dark)">Educação Financeira</h1>
                <p className="text-sm text-(--color-muted)">
                    Artigos para te ajudar a organizar suas finanças e tomar decisões melhores.
                </p>
            </div>

            {renderContent()}
        </div>
    );
}
