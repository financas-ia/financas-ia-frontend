import MonthBudgetCard from "@/features/orcamentos/components/MonthBudgetCard";
import MinhasContasTab from "@/features/orcamentos/components/MinhasContasTab";

export default function OrcamentosPage() {
    return (
        <div className="flex flex-col gap-6 p-4 md:p-8 max-w-6xl mx-auto w-full">
            <h1 className="text-2xl font-medium text-(--color-dark)">Orçamentos</h1>

            <MonthBudgetCard />

            <section className="flex flex-col gap-4">
                <h2 className="text-lg font-medium text-(--color-dark)">Minhas contas</h2>
                <MinhasContasTab />
            </section>
        </div>
    );
}
