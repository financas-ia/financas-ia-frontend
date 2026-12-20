import { PiggyBank } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

interface SavingsGoalsEmptyStateProps {
    onNew: () => void;
}

export default function SavingsGoalsEmptyState({ onNew }: SavingsGoalsEmptyStateProps) {
    return (
        <Card className="flex flex-col items-center justify-center gap-4 py-12 text-center">
            <PiggyBank className="w-10 h-10 text-(--color-muted)" aria-hidden="true" />
            <h2 className="text-lg font-medium text-(--color-dark)">Nenhuma meta de economia ainda</h2>
            <p className="text-sm text-(--color-muted) max-w-sm">
                Crie uma meta para acompanhar seu progresso e guardar dinheiro com propósito.
            </p>
            <Button type="button" variant="primary" onClick={onNew}>
                Nova meta
            </Button>
        </Card>
    );
}
