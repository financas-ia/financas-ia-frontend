import LoadError from "@/features/investimentos/components/LoadError";
import QuoteList from "@/features/investimentos/components/QuoteList";
import { useRemote } from "@/features/investimentos/hooks/useRemote";
import { portfolioService } from "@/features/investimentos/services/portfolio.service";

/**
 * Busca as cotações à parte, para uma falha aqui não esconder a carteira. Consulta uma vez; nova consulta
 * só a pedido, porque a atualização no servidor tem limite diário.
 */
export default function QuotesSection() {
    const { data, isLoading, failed, retry } = useRemote(portfolioService.quotes);

    if (failed) return <LoadError message="Não foi possível carregar as cotações." onRetry={retry} />;
    // Sem indicador de carregamento: quem não tem ativo cotável veria a seção piscar e sumir.
    return data && <QuoteList data={data} isLoading={isLoading} onRefresh={retry} />;
}
