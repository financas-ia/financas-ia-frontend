import { useState } from "react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import { useTransactions } from "@/features/transacoes/hooks/useTransactions";
import TransactionsFiltersBar from "@/features/transacoes/components/TransactionsFiltersBar";
import TransactionsList from "@/features/transacoes/components/TransactionsList";
import TransactionsSkeleton from "@/features/transacoes/components/TransactionsSkeleton";
import TransactionsEmptyState from "@/features/transacoes/components/TransactionsEmptyState";
import TransactionsFilteredEmptyState from "@/features/transacoes/components/TransactionsFilteredEmptyState";
import TransactionsErrorState from "@/features/transacoes/components/TransactionsErrorState";
import TransactionsPagination from "@/features/transacoes/components/TransactionsPagination";
import TransactionModal from "@/features/transacoes/components/TransactionModal";
import type { Transaction } from "@/features/transacoes/types/transaction";

export default function TransacoesPage() {
    const {
        filters,
        updateFilters,
        clearFilters,
        hasActiveFilters,
        page,
        setPage,
        pageSize,
        data,
        total,
        isLoading,
        error,
        refetch,
        removeTransaction,
    } = useTransactions();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

    const openCreateModal = () => {
        setEditingTransaction(null);
        setIsModalOpen(true);
    };

    const openEditModal = (transaction: Transaction) => {
        setEditingTransaction(transaction);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingTransaction(null);
    };

    const handleSaved = async (_transaction: Transaction, mode: "create" | "edit") => {
        closeModal();
        toast.success(mode === "create" ? "Lançamento criado com sucesso!" : "Lançamento atualizado com sucesso!");
        await refetch();
    };

    const handleDelete = (transaction: Transaction) => {
        const confirmed = window.confirm(`Excluir o lançamento "${transaction.description}"?`);
        if (!confirmed) return;
        removeTransaction(transaction.id);
    };

    const renderContent = () => {
        if (isLoading) return <TransactionsSkeleton />;
        if (error) return <TransactionsErrorState onRetry={refetch} />;
        if (data.length === 0 && hasActiveFilters) {
            return <TransactionsFilteredEmptyState onClearFilters={clearFilters} />;
        }
        if (data.length === 0) {
            return <TransactionsEmptyState onNew={openCreateModal} />;
        }
        return (
            <>
                <TransactionsList transactions={data} onEdit={openEditModal} onDelete={handleDelete} />
                <TransactionsPagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
            </>
        );
    };

    return (
        <div className="flex flex-col gap-6 p-4 md:p-8 max-w-5xl mx-auto w-full">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <h1 className="text-2xl font-medium text-(--color-dark)">Lançamentos</h1>
                <Button type="button" variant="primary" onClick={openCreateModal} className="w-full md:w-auto">
                    + Novo Lançamento
                </Button>
            </div>

            <TransactionsFiltersBar
                filters={filters}
                hasActiveFilters={hasActiveFilters}
                onChange={updateFilters}
                onClear={clearFilters}
            />

            {renderContent()}

            <TransactionModal
                isOpen={isModalOpen}
                transaction={editingTransaction}
                onClose={closeModal}
                onSaved={handleSaved}
            />
        </div>
    );
}
