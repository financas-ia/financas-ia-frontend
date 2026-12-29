import Button from "@/components/ui/Button";
import { pageItems } from "@/lib/pagination";
import { PAGE_SIZES } from "@/features/transacoes/utils/pageSize";

interface TransactionsPaginationProps {
    page: number;
    pageSize: number;
    total: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (pageSize: number) => void;
}

export default function TransactionsPagination({
    page,
    pageSize,
    total,
    onPageChange,
    onPageSizeChange,
}: TransactionsPaginationProps) {
    const totalPages = Math.max(1, Math.ceil(total / pageSize));

    // Com poucos lançamentos, não há o que escolher.
    if (total <= PAGE_SIZES[0]) return null;

    const first = (page - 1) * pageSize + 1;

    return (
        <div className="flex flex-col items-center gap-3">
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-(--color-muted)">
                <span role="status">
                    {first}–{Math.min(page * pageSize, total)} de {total}
                </span>
                <label className="flex items-center gap-2">
                    Por página
                    <select
                        value={pageSize}
                        onChange={(e) => onPageSizeChange(Number(e.target.value))}
                        className="min-h-11 md:min-h-9 rounded-(--radius-md) border border-(--color-border) bg-(--color-surface) px-2 text-(--color-dark) focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary)"
                    >
                        {PAGE_SIZES.map((size) => (
                            <option key={size} value={size}>
                                {size}
                            </option>
                        ))}
                    </select>
                </label>
            </div>
            {totalPages > 1 && (
        <nav aria-label="Paginação de lançamentos" className="flex flex-wrap items-center justify-center gap-2">
            <Button
                type="button"
                variant="secondary"
                onClick={() => onPageChange(page - 1)}
                disabled={page === 1}
            >
                Anterior
            </Button>
            {pageItems(page, totalPages).map((pageNumber, index) => {
                if (pageNumber === null) {
                    return <span key={`gap-${index}`} aria-hidden="true" className="text-(--color-muted)">…</span>;
                }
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
            )}
        </div>
    );
}
