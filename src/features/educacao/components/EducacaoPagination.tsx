import Button from "@/components/ui/Button";
import { pageItems } from "@/lib/pagination";

interface EducacaoPaginationProps {
    page: number;
    pageSize: number;
    total: number;
    onPageChange: (page: number) => void;
}

export default function EducacaoPagination({ page, pageSize, total, onPageChange }: EducacaoPaginationProps) {
    const totalPages = Math.max(1, Math.ceil(total / pageSize));

    if (totalPages <= 1) return null;

    return (
        <nav aria-label="Paginação de conteúdo educativo" className="flex flex-wrap items-center justify-center gap-2 mt-4">
            <Button
                type="button"
                variant="secondary"
                aria-label="Página anterior"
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
                aria-label="Página seguinte"
                onClick={() => onPageChange(page + 1)}
                disabled={page === totalPages}
            >
                Próximo
            </Button>
        </nav>
    );
}
