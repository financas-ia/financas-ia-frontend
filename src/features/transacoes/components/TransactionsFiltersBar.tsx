import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import TransactionFilterFields from "@/features/transacoes/components/TransactionFilterFields";
import type { TransactionFiltersState } from "@/features/transacoes/hooks/useTransactions";

const MOBILE_FILTERS_TITLE_ID = "transaction-mobile-filters-title";

interface TransactionsFiltersBarProps {
    filters: TransactionFiltersState;
    hasActiveFilters: boolean;
    onChange: (patch: Partial<TransactionFiltersState>) => void;
    onClear: () => void;
}

export default function TransactionsFiltersBar({ filters, hasActiveFilters, onChange, onClear }: TransactionsFiltersBarProps) {
    const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

    return (
        <>
            <div className="lg:hidden">
                <Button type="button" variant="secondary" onClick={() => setIsMobileFiltersOpen(true)} className="w-full">
                    <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                    Filtros
                </Button>
            </div>

            <Card className="hidden lg:flex flex-wrap gap-4 items-end">
                <TransactionFilterFields filters={filters} onChange={onChange} />
                {hasActiveFilters && (
                    <Button type="button" variant="secondary" onClick={onClear}>
                        Limpar filtros
                    </Button>
                )}
            </Card>

            <Modal isOpen={isMobileFiltersOpen} onClose={() => setIsMobileFiltersOpen(false)} titleId={MOBILE_FILTERS_TITLE_ID}>
                <div className="flex flex-col gap-(--space-form-gap)">
                    <div className="flex items-center justify-between">
                        <h2 id={MOBILE_FILTERS_TITLE_ID} className="text-lg font-medium text-(--color-dark)">
                            Filtros
                        </h2>
                        <button
                            type="button"
                            onClick={() => setIsMobileFiltersOpen(false)}
                            aria-label="Fechar modal"
                            className="flex items-center justify-center w-8 h-8 rounded-(--radius-md) hover:bg-(--color-background)/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
                        >
                            <X className="w-5 h-5 text-(--color-dark)" aria-hidden="true" />
                        </button>
                    </div>

                    <TransactionFilterFields filters={filters} onChange={onChange} />

                    <div className="flex justify-end gap-3 mt-2">
                        {hasActiveFilters && (
                            <Button type="button" variant="secondary" onClick={onClear}>
                                Limpar filtros
                            </Button>
                        )}
                        <Button type="button" variant="primary" onClick={() => setIsMobileFiltersOpen(false)}>
                            Aplicar
                        </Button>
                    </div>
                </div>
            </Modal>
        </>
    );
}
