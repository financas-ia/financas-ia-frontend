// Mock temporário em memória: o conteúdo de Educação Financeira virá do
// Prismic CMS (ver ADR-014), mas ainda não existe conta/espaço Prismic
// configurado para o projeto. Enquanto isso, esta implementação expõe a
// mesma assinatura `Promise`-based que a integração real terá (uma listagem
// paginada de posts), para que trocar o mock pela chamada real ao Prismic no
// futuro não exija mudanças nos componentes/hooks consumidores — mesmo
// padrão já adotado em `src/features/orcamentos/services/savingsGoal.service.ts`
// e `src/features/admin/services/admin.service.ts`.
import type { Post, PostsListResult } from "@/features/educacao/types/post";

const NETWORK_DELAY_MS = 500;

function delay<T>(value: T): Promise<T> {
    return new Promise((resolve) => setTimeout(() => resolve(value), NETWORK_DELAY_MS));
}

const posts: Post[] = [
    {
        id: "1",
        title: "Como montar uma reserva de emergência",
        cover: {
            url: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80",
            alt: "Cofrinho de porco em cima de uma mesa de madeira ao lado de moedas empilhadas",
        },
        summary:
            "Entenda quanto guardar, onde investir e como priorizar a reserva de emergência antes de qualquer outro objetivo financeiro.",
        readingTimeMinutes: 6,
        publishedAt: "2026-11-02",
    },
    {
        id: "2",
        title: "O que é Open Finance e como ele te beneficia",
        cover: {
            url: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&q=80",
            alt: "Pessoa utilizando um aplicativo bancário no celular",
        },
        summary:
            "Veja como o compartilhamento de dados entre instituições financeiras, autorizado por você, pode gerar ofertas melhores de crédito e investimentos.",
        readingTimeMinutes: 8,
        publishedAt: "2026-10-28",
    },
    {
        id: "3",
        title: "Como sair das dívidas do cartão de crédito",
        cover: {
            url: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=800&q=80",
            alt: "Cartões de crédito espalhados sobre uma mesa",
        },
        summary:
            "Um passo a passo prático para renegociar dívidas, evitar o rotativo e recuperar o controle do orçamento mensal.",
        readingTimeMinutes: 7,
        publishedAt: "2026-10-15",
    },
    {
        id: "4",
        title: "Orçamento 50-30-20: vale a pena seguir essa regra?",
        cover: {
            url: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&q=80",
            alt: "Planilha de orçamento impressa com calculadora e caneta sobre a mesa",
        },
        summary:
            "Analisamos os prós e contras do método 50-30-20 para dividir a renda entre essenciais, desejos e investimentos.",
        readingTimeMinutes: 5,
        publishedAt: "2026-10-01",
    },
    {
        id: "5",
        title: "Investimentos para iniciantes: por onde começar",
        cover: {
            url: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&q=80",
            alt: "Gráfico de crescimento financeiro exibido em um monitor",
        },
        summary:
            "Renda fixa, Tesouro Direto e fundos: entenda as opções mais indicadas para quem está dando os primeiros passos.",
        readingTimeMinutes: 9,
        publishedAt: "2026-09-20",
    },
    {
        id: "6",
        title: "Como funciona o score de crédito",
        cover: {
            url: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=800&q=80",
            alt: "Pessoa analisando gráficos de crédito em um notebook",
        },
        summary:
            "Descubra quais fatores influenciam o seu score e o que você pode fazer hoje para melhorá-lo com o tempo.",
        readingTimeMinutes: 6,
        publishedAt: "2026-09-08",
    },
    {
        id: "7",
        title: "Planejamento financeiro para casais",
        cover: {
            url: "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=800&q=80",
            alt: "Casal conversando e revisando contas em casa",
        },
        summary:
            "Dicas para alinhar expectativas, dividir despesas e criar metas financeiras em conjunto sem gerar conflitos.",
        readingTimeMinutes: 7,
        publishedAt: "2026-08-25",
    },
    {
        id: "8",
        title: "Imposto de Renda: o que você precisa saber",
        cover: {
            url: "https://images.unsplash.com/photo-1554224155-1696413565d3?w=800&q=80",
            alt: "Formulários de declaração de imposto de renda sobre a mesa",
        },
        summary:
            "Um guia simples sobre prazos, deduções e documentos essenciais para declarar o Imposto de Renda sem dor de cabeça.",
        readingTimeMinutes: 10,
        publishedAt: "2026-08-10",
    },
    {
        id: "9",
        title: "Como negociar um aumento de salário",
        cover: {
            url: "https://images.unsplash.com/photo-1521791136064-7986c2920216?w=800&q=80",
            alt: "Pessoa em uma reunião de trabalho apertando a mão de outra pessoa",
        },
        summary:
            "Estratégias práticas para se preparar, argumentar com dados e escolher o melhor momento para pedir um aumento.",
        readingTimeMinutes: 6,
        publishedAt: "2026-07-30",
    },
    {
        id: "10",
        title: "Aposentadoria: INSS, previdência privada ou os dois?",
        cover: {
            url: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=800&q=80",
            alt: "Casal de idosos sorrindo ao ar livre",
        },
        summary:
            "Compare as opções disponíveis para planejar o futuro e entenda como combiná-las de acordo com seus objetivos.",
        readingTimeMinutes: 9,
        publishedAt: "2026-07-14",
    },
    {
        id: "11",
        title: "Como economizar na conta de luz e água",
        cover: {
            url: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=800&q=80",
            alt: "Lâmpada acesa pendurada em um ambiente residencial",
        },
        summary:
            "Pequenas mudanças de hábito que reduzem o consumo doméstico e liberam espaço no orçamento todo mês.",
        readingTimeMinutes: 5,
        publishedAt: "2026-06-29",
    },
    {
        id: "12",
        title: "Golpes financeiros comuns e como se proteger",
        cover: {
            url: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800&q=80",
            alt: "Cadeado digital sobre um teclado de notebook representando segurança online",
        },
        summary:
            "Conheça os golpes mais frequentes envolvendo Pix, cartões e falsos atendentes de banco, e como se prevenir.",
        readingTimeMinutes: 8,
        publishedAt: "2026-06-12",
    },
];

const DEFAULT_PAGE_SIZE = 6;

export const educacaoService = {
    listPosts: (page = 1, pageSize = DEFAULT_PAGE_SIZE): Promise<PostsListResult> => {
        const start = (page - 1) * pageSize;
        const data = posts.slice(start, start + pageSize);
        return delay({ data, total: posts.length, page, pageSize });
    },
};
