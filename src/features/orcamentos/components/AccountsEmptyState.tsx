import { Landmark } from "lucide-react";
import { toast } from "react-toastify";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

export default function AccountsEmptyState() {
    const handleConnect = () => {
        // O fluxo real de conexão (Pluggy Connect Token) é tratado em outra
        // issue; aqui só sinalizamos que a ação ainda não está disponível.
        toast.info("Em breve você poderá conectar uma conta.");
    };

    return (
        <Card className="flex flex-col items-center justify-center gap-4 py-12 text-center">
            <Landmark className="w-10 h-10 text-(--color-muted)" aria-hidden="true" />
            <h2 className="text-lg font-medium text-(--color-dark)">Nenhuma conta conectada ainda</h2>
            <p className="text-sm text-(--color-muted) max-w-sm">
                Conecte uma conta bancária para acompanhar seus saldos e movimentações automaticamente.
            </p>
            <Button type="button" variant="primary" onClick={handleConnect}>
                Conectar conta
            </Button>
        </Card>
    );
}
