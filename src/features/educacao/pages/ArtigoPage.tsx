import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { formatDateBR } from "@/features/transacoes/utils/format";
import { usePost } from "@/features/educacao/hooks/usePost";
import ArticleSkeleton from "@/features/educacao/components/ArticleSkeleton";
import EducacaoErrorState from "@/features/educacao/components/EducacaoErrorState";

export default function ArtigoPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { data, isLoading, error, refetch } = usePost(id);

    const renderContent = () => {
        if (isLoading) return <ArticleSkeleton />;
        if (error || !data) return <EducacaoErrorState onRetry={refetch} />;

        return (
            <Card className="flex flex-col gap-0 p-0 overflow-hidden">
                {data.cover.url && (
                    <img
                        src={data.cover.url}
                        alt={data.cover.alt}
                        className="w-full max-h-96 object-cover"
                    />
                )}
                <div className="flex flex-col gap-4 p-4 md:p-8">
                    <div className="flex flex-col gap-2">
                        <h1 className="text-2xl md:text-3xl font-semibold text-(--color-dark)">{data.title}</h1>
                        <div className="flex items-center gap-3">
                            <span className="text-sm text-(--color-muted)">{formatDateBR(data.publishedAt)}</span>
                            <Badge variant="default">{data.readingTimeMinutes} min de leitura</Badge>
                        </div>
                    </div>
                    {data.body ? (
                        <div
                            className="flex flex-col gap-4 text-(--color-dark) [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:text-lg [&_h3]:font-semibold [&_p]:text-base [&_p]:leading-relaxed [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_a]:text-(--color-primary) [&_a]:underline [&_strong]:font-semibold [&_img]:rounded-(--radius-md)"
                            dangerouslySetInnerHTML={{ __html: data.body }}
                        />
                    ) : (
                        <p className="text-sm text-(--color-muted)">{data.summary}</p>
                    )}
                </div>
            </Card>
        );
    };

    return (
        <div className="flex flex-col gap-6 p-4 md:p-8 max-w-3xl mx-auto w-full">
            <button
                type="button"
                onClick={() => navigate("/educacao")}
                className="flex items-center gap-2 w-fit text-sm text-(--color-muted) hover:text-(--color-dark) transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary) rounded-(--radius-sm)"
            >
                <ArrowLeft size={16} />
                Voltar para Educação Financeira
            </button>

            {renderContent()}
        </div>
    );
}
