import { useState } from "react";
import Chip from "@/components/ui/Chip";
import MinhasContasTab from "@/features/orcamentos/components/MinhasContasTab";
import EconomiaTab from "@/features/orcamentos/components/EconomiaTab";

type OrcamentosTab = "contas" | "economia";

export default function OrcamentosPage() {
    const [tab, setTab] = useState<OrcamentosTab>("economia");

    return (
        <div className="flex flex-col gap-6 p-4 md:p-8 max-w-5xl mx-auto w-full">
            <h1 className="text-2xl font-medium text-(--color-dark)">Orçamentos</h1>

            <div className="flex gap-3" role="tablist" aria-label="Seções de orçamentos">
                <Chip role="tab" aria-selected={tab === "contas"} active={tab === "contas"} onClick={() => setTab("contas")}>
                    Minhas Contas
                </Chip>
                <Chip
                    role="tab"
                    aria-selected={tab === "economia"}
                    active={tab === "economia"}
                    onClick={() => setTab("economia")}
                >
                    Economia
                </Chip>
            </div>

            {tab === "contas" ? <MinhasContasTab /> : <EconomiaTab />}
        </div>
    );
}
