import { useState } from "react";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import Button from "@/components/ui/Button";
import { useTransactions } from "@/features/transacoes/hooks/useTransactions";
import { useCategories } from "@/features/transacoes/hooks/useCategories";
import TransactionsFiltersBar from "@/features/transacoes/components/TransactionsFiltersBar";
import TransactionsList from "@/features/transacoes/components/TransactionsList";
import TransactionsSkeleton from "@/features/transacoes/components/TransactionsSkeleton";
import TransactionsEmptyState from "@/features/transacoes/components/TransactionsEmptyState";
import TransactionsFilteredEmptyState from "@/features/transacoes/components/TransactionsFilteredEmptyState";
import TransactionsErrorState from "@/features/transacoes/components/TransactionsErrorState";
import TransactionsPagination from "@/features/transacoes/components/TransactionsPagination";
import TransactionModal from "@/features/transacoes/components/TransactionModal";
import ConfirmModal from "@/components/ui/ConfirmModal";
import SimilarTransactionsModal from "@/features/transacoes/components/SimilarTransactionsModal";
import { transactionService } from "@/features/transacoes/services/transaction.service";
import { buildOffer, shouldOfferSimilar, type SimilarOffer } from "@/features/transacoes/utils/similar";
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
        setPageSize,
        data,
        total,
        isLoading,
        error,
        refetch,
        removeTransaction,
    } = useTransactions();
    const { categories } = useCategories();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
    const [deletingTransaction, setDeletingTransaction] = useState<Transaction | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const [similarOffer, setSimilarOffer] = useState<(SimilarOffer & { saved: Transaction }) | null>(null);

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

    // A pergunta sobre os iguais é um extra: se a consulta falhar, a edição já está salva.
    const offerSimilar = async (saved: Transaction) => {
        try {
            const offer = buildOffer(await transactionService.similar(saved.id), saved);
            setSimilarOffer(offer && { ...offer, saved });
        } catch {
            setSimilarOffer(null);
        }
    };

    const handleSaved = async (saved: Transaction, mode: "create" | "edit") => {
        const shouldOffer = shouldOfferSimilar(editingTransaction, saved);
        closeModal();
        if (shouldOffer) void offerSimilar(saved);
        toast.success(mode === "create" ? "Lançamento criado com sucesso!" : "Lançamento atualizado com sucesso!");
        await refetch();
    };

    const handleDelete = (transaction: Transaction) => {
        setDeletingTransaction(transaction);
    };

    const cancelDelete = () => {
        if (isDeleting) return;
        setDeletingTransaction(null);
    };

    const confirmDelete = async () => {
        if (!deletingTransaction) return;
        setIsDeleting(true);
        try {
            await removeTransaction(deletingTransaction.id);
        } finally {
            setIsDeleting(false);
            setDeletingTransaction(null);
        }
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
                <TransactionsList transactions={data} categories={categories} onEdit={openEditModal} onDelete={handleDelete} />
                <TransactionsPagination
                    page={page}
                    pageSize={pageSize}
                    total={total}
                    onPageChange={setPage}
                    onPageSizeChange={setPageSize}
                />
            </>
        );
    };

    return (
        <div className="flex flex-col gap-6 md:p-8 max-w-5xl mx-auto w-full">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <h1 className="text-2xl font-medium text-(--color-dark)">Lançamentos</h1>
                <div className="flex flex-col md:flex-row md:items-center gap-2">
                    <Link
                        to="/transacoes/organizar"
                        className="inline-flex min-h-11 items-center justify-center px-3 text-sm underline text-(--color-primary-text)"
                    >
                        Organizar Outros
                    </Link>
                    <Button type="button" variant="primary" onClick={openCreateModal} className="w-full md:w-auto">
                        + Novo Lançamento
                    </Button>
                </div>
            </div>

            <TransactionsFiltersBar
                filters={filters}
                hasActiveFilters={hasActiveFilters}
                onChange={updateFilters}
                onClear={clearFilters}
            />

            {renderContent()}

            {/* Montado só quando aberto: cada abertura começa com o formulário limpo. */}
            {isModalOpen && (
                <TransactionModal
                    key={editingTransaction?.id ?? "new"}
                    isOpen
                    transaction={editingTransaction}
                    onClose={closeModal}
                    onSaved={handleSaved}
                />
            )}

            {similarOffer && (
                <SimilarTransactionsModal
                    {...similarOffer}
                    transactionId={similarOffer.saved.id}
                    categoryId={similarOffer.saved.categoryId}
                    categoryName={similarOffer.saved.categoryName}
                    ruleCategoryName={
                        categories.find((category) => category.id === similarOffer.pausedRule?.categoryId)?.name ??
                        "a categoria anterior"
                    }
                    onClose={() => setSimilarOffer(null)}
                    onApplied={() => void refetch()}
                />
            )}

            <ConfirmModal
                isOpen={deletingTransaction !== null}
                title="Excluir lançamento?"
                description={
                    deletingTransaction ? (
                        <>
                            Tem certeza que deseja excluir o lançamento{" "}
                            <strong className="font-medium">{deletingTransaction.description}</strong>? Essa ação não
                            pode ser desfeita.
                        </>
                    ) : null
                }
                confirmLabel="Excluir"
                isConfirming={isDeleting}
                onConfirm={confirmDelete}
                onCancel={cancelDelete}
            />
        </div>
    );
}
