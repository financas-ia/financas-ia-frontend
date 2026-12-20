import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

interface AdminUsersFilteredEmptyStateProps {
    onClearFilters: () => void;
}

export default function AdminUsersFilteredEmptyState({ onClearFilters }: AdminUsersFilteredEmptyStateProps) {
    return (
        <Card className="flex flex-col items-center justify-center gap-4 py-12 text-center">
            <p className="text-sm text-(--color-muted) max-w-sm">
                Nenhum usuário encontrado para os filtros selecionados.
            </p>
            <Button type="button" variant="secondary" onClick={onClearFilters}>
                Limpar filtros
            </Button>
        </Card>
    );
}
