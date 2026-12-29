import { useNavigate } from "react-router-dom";
import { BookOpen } from "lucide-react";
import Badge from "@/components/ui/Badge";
import { formatDateBR } from "@/features/transacoes/utils/format";
import type { Post } from "@/features/educacao/types/post";

interface PostCardProps {
    post: Post;
}

/**
 * Baseado visualmente em `components/ui/Card`, mas usando `article` para
 * semântica de conteúdo (ver RF-08) em vez do `div` genérico do `Card`.
 */
export default function PostCard({ post }: PostCardProps) {
    const navigate = useNavigate();

    const handleClick = () => {
        navigate(`/educacao/${post.id}`);
    };

    return (
        <article
            tabIndex={0}
            role="button"
            onClick={handleClick}
            onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    handleClick();
                }
            }}
            className="flex flex-col gap-3 bg-(--color-surface) rounded-(--radius-md) shadow-(--shadow-sm) overflow-hidden cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary) focus-visible:outline-offset-2"
        >
            {post.cover.url ? (
                <img
                    src={post.cover.url}
                    alt={post.cover.alt}
                    loading="lazy"
                    className="aspect-video w-full object-cover"
                />
            ) : (
                <div className="aspect-video w-full flex items-center justify-center bg-(--color-dark)/5">
                    <BookOpen className="w-8 h-8 text-(--color-muted)" aria-hidden="true" />
                </div>
            )}
            <div className="flex flex-col gap-2 p-4 pt-0">
                <h3 className="text-base font-medium text-(--color-dark) line-clamp-2">{post.title}</h3>
                <p className="text-sm text-(--color-muted) line-clamp-3">{post.summary}</p>
                <div className="flex flex-wrap items-center justify-between gap-2 mt-1">
                    <span className="text-xs text-(--color-muted)">{formatDateBR(post.publishedAt)}</span>
                    <Badge variant="default">{post.readingTimeMinutes} min de leitura</Badge>
                </div>
            </div>
        </article>
    );
}
