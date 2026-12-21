/** Imagem de capa de um post educativo, com alt-text obrigatório para acessibilidade. */
export interface PostCoverImage {
    url: string;
    alt: string;
}

/**
 * Post de educação financeira, mapeado a partir de um documento real do
 * Prismic CMS (Custom Type `post`, ver ADR-014). O mapeamento fica em
 * `educacao.service.ts`.
 */
export interface Post {
    id: string;
    title: string;
    cover: PostCoverImage;
    summary: string;
    /** Corpo completo do post em HTML, consumido na página de leitura do artigo. */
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
