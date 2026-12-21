import { Landmark } from "lucide-react";
import Card from "@/components/ui/Card";
import ConnectAccountButton from "@/features/orcamentos/components/ConnectAccountButton";

interface AccountsEmptyStateProps {
    onConnected: () => void;
}

export default function AccountsEmptyState({ onConnected }: AccountsEmptyStateProps) {
    return (
        <Card className="flex flex-col items-center justify-center gap-4 py-12 text-center">
            <Landmark className="w-10 h-10 text-(--color-muted)" aria-hidden="true" />
            <h2 className="text-lg font-medium text-(--color-dark)">Nenhuma conta conectada ainda</h2>
            <p className="text-sm text-(--color-muted) max-w-sm">
                Conecte uma conta bancária para acompanhar seus saldos e movimentações automaticamente.
            </p>
            <ConnectAccountButton onConnected={onConnected} />
        </Card>
    );
}
