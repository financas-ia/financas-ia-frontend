// Integração real com o Prismic CMS (ver ADR-014). O conteúdo é gerido no
// repositório Prismic "predictia" (Custom Type `post`, campos: uid, capa
// (imagem), titulo, resumo, conteudo (rich text)). A API de conteúdo é
// pública para a master (sem token de acesso necessário).
import * as prismic from "@prismicio/client";
import type { Post, PostsListResult } from "@/features/educacao/types/post";

const REPOSITORY_NAME = import.meta.env.VITE_PRISMIC_REPOSITORY_NAME || "predictia";
const WORDS_PER_MINUTE = 200;

const client = prismic.createClient(REPOSITORY_NAME);

interface PostDocumentData {
    titulo: prismic.TitleField;
    capa: prismic.ImageField;
    resumo: prismic.KeyTextField;
    conteudo: prismic.RichTextField;
}

/** Estima o tempo de leitura a partir da contagem de palavras do corpo do post. */
function estimateReadingTimeMinutes(richText: prismic.RichTextField): number {
    const text = prismic.asText(richText) ?? "";
    const wordCount = text.trim().length > 0 ? text.trim().split(/\s+/).length : 0;
    return Math.max(1, Math.round(wordCount / WORDS_PER_MINUTE));
}

/** O CMS envia o instante em UTC; a data exibida é a do fuso de quem lê. */
function toLocalDate(instant: string | null): string {
    const date = new Date(instant ?? "");
    if (Number.isNaN(date.getTime())) return "";
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
}

function mapDocumentToPost(document: prismic.PrismicDocument): Post {
    const data = document.data as PostDocumentData;
    return {
        id: document.id,
        title: prismic.asText(data.titulo) || document.uid || "Sem título",
        cover: {
            url: data.capa?.url ?? "",
            alt: data.capa?.alt ?? "",
        },
        summary: data.resumo ?? "",
        body: prismic.asHTML(data.conteudo) ?? undefined,
        readingTimeMinutes: estimateReadingTimeMinutes(data.conteudo),
        publishedAt: toLocalDate(document.first_publication_date),
    };
}

export const educacaoService = {
    listPosts: async (page = 1, pageSize = 6): Promise<PostsListResult> => {
        const response = await client.getByType("post", {
            page,
            pageSize,
            orderings: [{ field: "document.first_publication_date", direction: "desc" }],
        });

        return {
            data: response.results.map(mapDocumentToPost),
            total: response.total_results_size,
            page: response.page,
            pageSize: response.results_per_page,
        };
    },

    getPostById: async (id: string): Promise<Post> => {
        const document = await client.getByID(id);
        return mapDocumentToPost(document);
    },
};
