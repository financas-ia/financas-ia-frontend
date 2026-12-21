/** Imagem de capa de um post educativo, com alt-text obrigatório para acessibilidade. */
export interface PostCoverImage {
    url: string;
    alt: string;
}

/**
 * Post de educação financeira. Espelha o shape que a integração real do
 * Prismic CMS terá (ver ADR-014) — por enquanto populado via mock, ver
 * `educacao.service.ts`.
 */
export interface Post {
    id: string;
    title: string;
    cover: PostCoverImage;
    summary: string;
    /** Corpo completo do post. Não é consumido nesta tela (sem página de detalhe ainda). */
    body?: string;
    readingTimeMinutes: number;
    /** Data de publicação no formato `yyyy-MM-dd`. */
    publishedAt: string;
}

export interface PostsListResult {
    data: Post[];
    total: number;
    page: number;
    pageSize: number;
}
