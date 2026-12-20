import { LayoutDashboard } from "lucide-react";
import Card from "@/components/ui/Card";

export default function DashboardEmptyState() {
    return (
        <Card className="flex flex-col items-center justify-center gap-4 py-12 text-center">
            <LayoutDashboard className="w-10 h-10 text-(--color-muted)" aria-hidden="true" />
            <h2 className="text-lg font-medium text-(--color-dark)">Ainda não há dados para exibir</h2>
            <p className="text-sm text-(--color-muted) max-w-sm">
                Registre lançamentos e configure um orçamento para começar a acompanhar seus indicadores aqui.
            </p>
        </Card>
    );
}
