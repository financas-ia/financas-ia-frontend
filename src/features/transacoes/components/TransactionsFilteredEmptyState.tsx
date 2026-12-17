import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

interface TransactionsFilteredEmptyStateProps {
    onClearFilters: () => void;
}

export default function TransactionsFilteredEmptyState({ onClearFilters }: TransactionsFilteredEmptyStateProps) {
    return (
        <Card className="flex flex-col items-center justify-center gap-4 py-12 text-center">
            <p className="text-sm text-(--color-muted) max-w-sm">
                Nenhum lançamento encontrado para os filtros selecionados.
            </p>
            <Button type="button" variant="secondary" onClick={onClearFilters}>
                Limpar filtros
            </Button>
        </Card>
    );
}
