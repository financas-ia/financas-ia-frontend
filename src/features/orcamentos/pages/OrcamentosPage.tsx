import MinhasContasTab from "@/features/orcamentos/components/MinhasContasTab";

export default function OrcamentosPage() {
    return (
        <div className="flex flex-col gap-6 p-4 md:p-8 max-w-6xl mx-auto w-full">
            <h1 className="text-2xl font-medium text-(--color-dark)">Orçamentos</h1>

            <MinhasContasTab />
        </div>
    );
}
