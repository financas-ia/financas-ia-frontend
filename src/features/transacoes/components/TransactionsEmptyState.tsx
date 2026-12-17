import { Wallet } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

interface TransactionsEmptyStateProps {
    onNew: () => void;
}

export default function TransactionsEmptyState({ onNew }: TransactionsEmptyStateProps) {
    return (
        <Card className="flex flex-col items-center justify-center gap-4 py-12 text-center">
            <Wallet className="w-10 h-10 text-(--color-muted)" aria-hidden="true" />
            <h2 className="text-lg font-medium text-(--color-dark)">Nenhum lançamento ainda</h2>
            <p className="text-sm text-(--color-muted) max-w-sm">
                Registre sua primeira receita ou despesa para começar a acompanhar suas finanças.
            </p>
            <Button type="button" variant="primary" onClick={onNew}>
                Novo Lançamento
            </Button>
        </Card>
    );
}
