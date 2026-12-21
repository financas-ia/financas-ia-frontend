import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import Chip from "@/components/ui/Chip";
import MinhasContasTab from "@/features/orcamentos/components/MinhasContasTab";
import EconomiaTab from "@/features/orcamentos/components/EconomiaTab";

type OrcamentosTab = "contas" | "economia";

export default function OrcamentosPage() {
    const [searchParams] = useSearchParams();
    const initialTab: OrcamentosTab = searchParams.get("tab") === "economia" ? "economia" : "contas";
    const [tab, setTab] = useState<OrcamentosTab>(initialTab);

    return (
        <div className="flex flex-col gap-6 p-4 md:p-8 max-w-6xl mx-auto w-full">
            <h1 className="text-2xl font-medium text-(--color-dark)">Orçamentos</h1>

            <div className="flex gap-2" role="tablist" aria-label="Seções de orçamentos">
                <Chip active={tab === "contas"} onClick={() => setTab("contas")} role="tab" aria-selected={tab === "contas"}>
                    Minhas Contas
                </Chip>
                <Chip active={tab === "economia"} onClick={() => setTab("economia")} role="tab" aria-selected={tab === "economia"}>
                    Economia
                </Chip>
            </div>

            {tab === "contas" ? <MinhasContasTab /> : <EconomiaTab />}
        </div>
    );
}
