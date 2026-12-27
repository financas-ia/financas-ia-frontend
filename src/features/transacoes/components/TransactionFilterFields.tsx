import { Search } from "lucide-react";
import Chip from "@/components/ui/Chip";
import Select from "@/components/ui/Select";
import Input from "@/components/ui/Input";
import { useCategories } from "@/features/transacoes/hooks/useCategories";
import type { TransactionFiltersState } from "@/features/transacoes/hooks/useTransactions";
import type { TransactionType } from "@/features/transacoes/types/transaction";

interface TransactionFilterFieldsProps {
    filters: TransactionFiltersState;
    onChange: (patch: Partial<TransactionFiltersState>) => void;
}

const TYPE_OPTIONS: { value: TransactionType | "todos"; label: string; tone?: "success" | "danger" }[] = [
    { value: "todos", label: "Todos" },
    { value: "CREDIT", label: "Receitas", tone: "success" },
    { value: "DEBIT", label: "Despesas", tone: "danger" },
];

export default function TransactionFilterFields({ filters, onChange }: TransactionFilterFieldsProps) {
    const { categories } = useCategories();

    return (
        <>
            <div className="flex flex-col gap-[5px]">
                <span className="text-base text-(--color-dark)">Tipo</span>
                <div className="flex gap-2">
                    {TYPE_OPTIONS.map((option) => (
                        <Chip
                            key={option.value}
                            active={filters.type === option.value}
                            tone={option.tone}
                            onClick={() => onChange({ type: option.value })}
                        >
                            {option.label}
                        </Chip>
                    ))}
                </div>
            </div>

            <div className="flex-1 min-w-[180px]">
                <Select
                    name="categoryId"
                    label="Categoria"
                    value={filters.categoryId}
                    onChange={(e) => onChange({ categoryId: e.target.value })}
                    wrapperClassName="w-full"
                    options={[
                        { value: "", label: "Todas as categorias" },
                        ...categories.map((category) => ({ value: category.id, label: category.name })),
                    ]}
                />
            </div>

            <div className="flex-1 min-w-[150px]">
                <Input
                    name="dateFrom"
                    label="De"
                    type="date"
                    value={filters.dateFrom}
                    onChange={(e) => onChange({ dateFrom: e.target.value })}
                    wrapperClassName="flex flex-col gap-[5px] w-full"
                />
            </div>

            <div className="flex-1 min-w-[150px]">
                <Input
                    name="dateTo"
                    label="Até"
                    type="date"
                    value={filters.dateTo}
                    error={
                        filters.dateFrom && filters.dateTo && filters.dateFrom > filters.dateTo
                            ? "A data final é anterior à inicial."
                            : undefined
                    }
                    onChange={(e) => onChange({ dateTo: e.target.value })}
                    wrapperClassName="flex flex-col gap-[5px] w-full"
                />
            </div>

            <div className="flex-1 min-w-[200px]">
                <div className="flex flex-col gap-[5px] w-full">
                    <label htmlFor="transaction-search" className="text-base text-(--color-dark)">
                        Buscar
                    </label>
                    <div className="relative flex items-center">
                        <Search className="absolute left-3 w-[18px] h-[18px] text-(--color-muted)" aria-hidden="true" />
                        <input
                            id="transaction-search"
                            type="text"
                            value={filters.search}
                            onChange={(e) => onChange({ search: e.target.value })}
                            placeholder="Buscar por descrição"
                            className="w-full h-[40px] rounded-(--radius-md) border-solid border-(--color-dark)/20 pl-10 pr-3 bg-(--color-surface) outline-none focus:border-(--color-primary) focus:ring-1 focus:ring-(--color-primary)"
                        />
                    </div>
                </div>
            </div>
        </>
    );
}
