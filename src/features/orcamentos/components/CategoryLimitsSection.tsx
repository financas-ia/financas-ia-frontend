import { useState } from "react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import { useCategoryLimits } from "@/features/orcamentos/hooks/useCategoryLimits";
import CategoryLimitCard from "@/features/orcamentos/components/CategoryLimitCard";
import CategoryLimitModal from "@/features/orcamentos/components/CategoryLimitModal";
import CategoryLimitsSkeleton from "@/features/orcamentos/components/CategoryLimitsSkeleton";
import CategoryLimitsErrorState from "@/features/orcamentos/components/CategoryLimitsErrorState";
import CategoryLimitsEmptyState from "@/features/orcamentos/components/CategoryLimitsEmptyState";
import type { CategoryLimit } from "@/features/orcamentos/types/categoryLimit";

export default function CategoryLimitsSection() {
    const { data, isLoading, error, refetch } = useCategoryLimits();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingLimit, setEditingLimit] = useState<CategoryLimit | null>(null);

    const openCreateModal = () => {
        setEditingLimit(null);
        setIsModalOpen(true);
    };

    const openEditModal = (limit: CategoryLimit) => {
        setEditingLimit(limit);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingLimit(null);
    };

    const handleSaved = async (_limit: CategoryLimit, mode: "create" | "edit") => {
        closeModal();
        toast.success(mode === "create" ? "Limite definido com sucesso!" : "Limite atualizado com sucesso!");
        await refetch();
    };

    const renderContent = () => {
        if (isLoading) return <CategoryLimitsSkeleton />;
        if (error) return <CategoryLimitsErrorState onRetry={refetch} />;
        if (data.length === 0) return <CategoryLimitsEmptyState onNew={openCreateModal} />;
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.map((limit) => (
                    <CategoryLimitCard key={limit.id} limit={limit} onEdit={openEditModal} />
                ))}
            </div>
        );
    };

    return (
        <section className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <h2 className="text-lg font-medium text-(--color-dark)">Limite mensal por categoria</h2>
                <Button type="button" variant="primary" onClick={openCreateModal} className="w-full sm:w-auto">
                    Definir limite
                </Button>
            </div>

            {renderContent()}

            <CategoryLimitModal
                key={editingLimit?.id ?? "new"}
                isOpen={isModalOpen}
                limit={editingLimit}
                presetCategoryId={editingLimit?.categoryId}
                existingLimits={data}
                onClose={closeModal}
                onSaved={handleSaved}
            />
        </section>
    );
}
