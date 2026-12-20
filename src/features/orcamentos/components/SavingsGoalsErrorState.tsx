import { AlertTriangle } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

interface SavingsGoalsErrorStateProps {
    onRetry: () => void;
}

export default function SavingsGoalsErrorState({ onRetry }: SavingsGoalsErrorStateProps) {
    return (
        <Card className="flex flex-col items-center justify-center gap-4 py-12 text-center">
            <AlertTriangle className="w-10 h-10 text-(--color-danger)" aria-hidden="true" />
            <p className="text-sm text-(--color-dark)">Não foi possível carregar as metas de economia.</p>
            <Button type="button" variant="secondary" onClick={onRetry}>
                Tentar novamente
            </Button>
        </Card>
    );
}
