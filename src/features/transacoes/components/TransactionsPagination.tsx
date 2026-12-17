import Button from "@/components/ui/Button";

interface TransactionsPaginationProps {
    page: number;
    pageSize: number;
    total: number;
    onPageChange: (page: number) => void;
}

export default function TransactionsPagination({ page, pageSize, total, onPageChange }: TransactionsPaginationProps) {
    const totalPages = Math.max(1, Math.ceil(total / pageSize));

    if (totalPages <= 1) return null;

    return (
        <nav aria-label="Paginação de lançamentos" className="flex items-center justify-center gap-2 mt-4">
            <Button
                type="button"
                variant="secondary"
                onClick={() => onPageChange(page - 1)}
                disabled={page === 1}
            >
                Anterior
            </Button>
            {Array.from({ length: totalPages }).map((_, index) => {
                const pageNumber = index + 1;
                return (
                    <Button
                        key={pageNumber}
                        type="button"
                        variant={pageNumber === page ? "primary" : "secondary"}
                        aria-current={pageNumber === page ? "page" : undefined}
                        onClick={() => onPageChange(pageNumber)}
                    >
                        {pageNumber}
                    </Button>
                );
            })}
            <Button
                type="button"
                variant="secondary"
                onClick={() => onPageChange(page + 1)}
                disabled={page === totalPages}
            >
                Próximo
            </Button>
        </nav>
    );
}
