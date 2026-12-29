import { useCallback, useState } from "react";
import { isAxiosError } from "axios";
import { Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Chip from "@/components/ui/Chip";
import ConfirmModal from "@/components/ui/ConfirmModal";
import LoadError from "@/features/investimentos/components/LoadError";
import { useRemote } from "@/features/investimentos/hooks/useRemote";
import { ruleService, type CategoryRule } from "@/features/configuracoes/services/rule.service";
import { TRANSACTION_TYPE_LABEL } from "@/features/transacoes/types/transaction";
import { notifyError } from "@/lib/notify";

const FILTERS = [
    { label: "Todas", auto: undefined },
    { label: "Automáticas", auto: true },
    { label: "Sugestões", auto: false },
] as const;

export default function RegrasPage() {
    const [auto, setAuto] = useState<boolean | undefined>(undefined);
    const [page, setPage] = useState(0);
    const [removing, setRemoving] = useState<CategoryRule | null>(null);
    const [isRemoving, setIsRemoving] = useState(false);

    const fetchRules = useCallback(async () => {
        try {
            return { rules: await ruleService.list(page, auto) };
        } catch (error) {
            // Servidor ainda sem as regras: avisa em vez de sugerir tentar de novo.
            if (isAxiosError(error) && error.response?.status === 404) return { rules: null };
            throw error;
        }
    }, [page, auto]);
    const { data, isLoading, failed, retry } = useRemote(fetchRules);

    const remove = async () => {
        if (!removing) return;
        setIsRemoving(true);
        try {
            await ruleService.remove(removing.id);
            toast.success("Regra removida.");
            if (page > 0 && data?.rules?.content.length === 1) setPage(page - 1);
            else retry();
        } catch {
            notifyError("Não foi possível remover a regra.");
        }
        setRemoving(null);
        setIsRemoving(false);
    };

    const renderList = () => {
        if (failed) return <LoadError message="Não foi possível carregar as regras." onRetry={retry} />;
        if (isLoading || !data) {
            return (
                <p role="status" className="text-sm text-(--color-muted)">
                    Carregando regras...
                </p>
            );
        }
        if (!data.rules) {
            return <p className="text-sm text-(--color-muted)">As regras ainda não estão disponíveis.</p>;
        }
        const { content, totalPages } = data.rules;
        if (content.length === 0) {
            return <p className="text-sm text-(--color-muted)">Nenhuma regra por aqui.</p>;
        }
        return (
            <>
                <Card>
                    <ul className="flex flex-col divide-y divide-(--color-border)">
                        {content.map((rule) => (
                            <li key={rule.id} className="flex items-center gap-2 py-3">
                                <div className="flex min-w-0 flex-1 flex-col gap-1">
                                    <span className="break-words text-(--color-dark)">{rule.description}</span>
                                    <span className="text-sm text-(--color-muted)">
                                        {rule.categoryName ?? "Categoria removida"}
                                        {rule.type && ` · ${TRANSACTION_TYPE_LABEL[rule.type]}`}
                                        {!rule.categoryActive && " · categoria inativa, regra ignorada"}
                                    </span>
                                    <span className="flex flex-wrap gap-2">
                                        <Badge variant={rule.auto ? "success" : "default"}>
                                            {rule.auto ? "Automática" : "Só sugestão"}
                                        </Badge>
                                        {rule.conflict && <Badge variant="danger">Em conflito</Badge>}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    aria-label={`Remover regra de ${rule.description}`}
                                    onClick={() => setRemoving(rule)}
                                    className="flex items-center justify-center size-11 shrink-0 rounded-(--radius-md) text-(--color-muted) hover:bg-(--color-background) hover:text-(--color-dark) focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary)"
                                >
                                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                                </button>
                            </li>
                        ))}
                    </ul>
                </Card>
                {totalPages > 1 && (
                    <div className="flex items-center justify-between gap-3 text-sm text-(--color-muted)">
                        <Button type="button" variant="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>
                            Anterior
                        </Button>
                        <span>
                            Página {page + 1} de {totalPages}
                        </span>
                        <Button
                            type="button"
                            variant="secondary"
                            disabled={page + 1 >= totalPages}
                            onClick={() => setPage(page + 1)}
                        >
                            Próxima
                        </Button>
                    </div>
                )}
            </>
        );
    };

    return (
        <>
            <p className="text-sm text-(--color-muted)">
                O sistema guarda a categoria que você escolhe para cada descrição. As automáticas categorizam sozinhas as
                próximas importações; as demais só sugerem.
            </p>
            <div role="group" aria-label="Filtrar regras" className="flex flex-wrap gap-2">
                {FILTERS.map((filter) => (
                    <Chip
                        key={filter.label}
                        active={auto === filter.auto}
                        aria-pressed={auto === filter.auto}
                        onClick={() => {
                            setAuto(filter.auto);
                            setPage(0);
                        }}
                    >
                        {filter.label}
                    </Chip>
                ))}
            </div>

            {renderList()}

            <ConfirmModal
                isOpen={removing !== null}
                title="Remover regra?"
                description={`A regra de "${removing?.description}" será apagada. O que já foi categorizado não muda.`}
                confirmLabel="Remover"
                confirmingLabel="Removendo..."
                isConfirming={isRemoving}
                onConfirm={() => void remove()}
                onCancel={() => !isRemoving && setRemoving(null)}
            />
        </>
    );
}
