import { Tag } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

interface CategoryLimitsEmptyStateProps {
    onNew: () => void;
}

export default function CategoryLimitsEmptyState({ onNew }: CategoryLimitsEmptyStateProps) {
    return (
        <Card className="flex flex-col items-center justify-center gap-4 py-12 text-center">
            <Tag className="w-10 h-10 text-(--color-muted)" aria-hidden="true" />
            <h2 className="text-lg font-medium text-(--color-dark)">Nenhum limite de categoria definido</h2>
            <p className="text-sm text-(--color-muted) max-w-sm">
                Defina limites mensais por categoria para controlar seus gastos.
            </p>
            <Button type="button" variant="primary" onClick={onNew}>
                Definir limite
            </Button>
        </Card>
    );
}
