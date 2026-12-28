import Card from "@/components/ui/Card";
import LoadError from "@/features/investimentos/components/LoadError";
import SimulationForm from "@/features/investimentos/components/SimulationForm";
import { useRemote } from "@/features/investimentos/hooks/useRemote";
import { simulationService } from "@/features/investimentos/services/simulation.service";

export default function SimuladorPage() {
    const allocation = useRemote(simulationService.currentAllocation);

    if (allocation.failed) return <LoadError message="Não foi possível carregar a sua carteira." onRetry={allocation.retry} />;
    if (!allocation.data) {
        return (
            <Card>
                <p role="status" className="text-sm text-(--color-muted)">
                    Carregando sua carteira...
                </p>
            </Card>
        );
    }
    return <SimulationForm allocation={allocation.data} />;
}
