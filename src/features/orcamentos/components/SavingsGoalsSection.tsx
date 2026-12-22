import { useState } from "react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { useSavingsGoals } from "@/features/orcamentos/hooks/useSavingsGoals";
import SavingsGoalCard from "@/features/orcamentos/components/SavingsGoalCard";
import SavingsGoalModal from "@/features/orcamentos/components/SavingsGoalModal";
import SavingsGoalsSkeleton from "@/features/orcamentos/components/SavingsGoalsSkeleton";
import SavingsGoalsErrorState from "@/features/orcamentos/components/SavingsGoalsErrorState";
import SavingsGoalsEmptyState from "@/features/orcamentos/components/SavingsGoalsEmptyState";
import type { SavingsGoal } from "@/features/orcamentos/types/savingsGoal";

export default function SavingsGoalsSection() {
    const { data, isLoading, error, refetch, removeGoal } = useSavingsGoals();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
    const [deletingGoal, setDeletingGoal] = useState<SavingsGoal | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const openCreateModal = () => {
        setEditingGoal(null);
        setIsModalOpen(true);
    };

    const openEditModal = (goal: SavingsGoal) => {
        setEditingGoal(goal);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingGoal(null);
    };

    const handleSaved = async (_goal: SavingsGoal, mode: "create" | "edit") => {
        closeModal();
        toast.success(mode === "create" ? "Meta criada com sucesso!" : "Meta atualizada com sucesso!");
        await refetch();
    };

    const cancelDelete = () => {
        if (isDeleting) return;
        setDeletingGoal(null);
    };

    const confirmDelete = async () => {
        if (!deletingGoal) return;
        setIsDeleting(true);
        try {
            await removeGoal(deletingGoal.id);
        } finally {
            setIsDeleting(false);
            setDeletingGoal(null);
        }
    };

    const renderContent = () => {
        if (isLoading) return <SavingsGoalsSkeleton />;
        if (error) return <SavingsGoalsErrorState onRetry={refetch} />;
        if (data.length === 0) return <SavingsGoalsEmptyState onNew={openCreateModal} />;
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.map((goal) => (
                    <SavingsGoalCard key={goal.id} goal={goal} onEdit={openEditModal} onDelete={setDeletingGoal} />
                ))}
            </div>
        );
    };

    return (
        <section className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <h2 className="text-lg font-medium text-(--color-dark)">Metas de economia</h2>
                <Button type="button" variant="primary" onClick={openCreateModal} className="w-full sm:w-auto">
                    + Nova meta
                </Button>
            </div>

            {renderContent()}

            <SavingsGoalModal
                key={editingGoal?.id ?? "new"}
                isOpen={isModalOpen}
                goal={editingGoal}
                existingGoals={data}
                onClose={closeModal}
                onSaved={handleSaved}
            />

            <ConfirmModal
                isOpen={deletingGoal !== null}
                title="Excluir meta?"
                description={
                    deletingGoal ? (
                        <>
                            Tem certeza que deseja excluir a meta{" "}
                            <strong className="font-medium">{deletingGoal.name}</strong>? Essa ação não pode ser
                            desfeita.
                        </>
                    ) : null
                }
                confirmLabel="Excluir"
                isConfirming={isDeleting}
                onConfirm={confirmDelete}
                onCancel={cancelDelete}
            />
        </section>
    );
}
