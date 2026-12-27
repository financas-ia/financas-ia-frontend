import { useCallback, useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmModal from "@/components/ui/ConfirmModal";
import CategoryFormModal from "@/features/configuracoes/components/CategoryFormModal";
import { categoryService } from "@/features/configuracoes/services/category.service";
import { KIND_LABEL } from "@/features/configuracoes/utils/categoryKind";
import type { Category } from "@/features/transacoes/types/transaction";
import { getCategoryIcon } from "@/lib/icons";
import { notifyError } from "@/lib/notify";

const ICON_BUTTON =
    "flex items-center justify-center w-9 h-9 shrink-0 rounded-(--radius-md) text-(--color-muted) hover:bg-(--color-background) hover:text-(--color-dark) focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary)";

export default function CategoriasPage() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
    /** `undefined`: formulário fechado; `null`: categoria nova. */
    const [editing, setEditing] = useState<Category | null | undefined>(undefined);
    const [deleting, setDeleting] = useState<Category | null>(null);
    const [isBusy, setIsBusy] = useState(false);

    const load = useCallback(async () => {
        try {
            setCategories(await categoryService.listAll());
            setStatus("ready");
        } catch {
            setStatus("error");
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load();
    }, [load]);

    const closeForm = useCallback(() => setEditing(undefined), []);
    const closeDelete = useCallback(() => setDeleting(null), []);

    const handleSaved = () => {
        toast.success(editing ? "Categoria atualizada." : "Categoria criada.");
        closeForm();
        void load();
    };

    const handleDelete = async () => {
        if (!deleting) return;
        setIsBusy(true);
        try {
            const result = await categoryService.remove(deleting.id);
            if (result.active === false) {
                toast.info("A categoria estava em uso: foi inativada e os lançamentos foram preservados.");
            } else {
                toast.success("Categoria excluída.");
            }
        } catch {
            notifyError("Não foi possível excluir a categoria.");
        }
        setDeleting(null);
        await load();
        setIsBusy(false);
    };

    const reactivate = async (category: Category) => {
        setIsBusy(true);
        try {
            await categoryService.update(category.id, { active: true });
            toast.success("Categoria reativada.");
        } catch {
            notifyError("Não foi possível reativar. Verifique se já há uma categoria ativa com o mesmo nome.");
        }
        await load();
        setIsBusy(false);
    };

    if (status !== "ready") {
        return (
            <Card className="flex flex-col items-start gap-3">
                <p className="text-sm text-(--color-muted)" role="status">
                    {status === "loading" ? "Carregando categorias..." : "Não foi possível carregar as categorias."}
                </p>
                {status === "error" && (
                    <Button type="button" variant="secondary" onClick={() => void load()}>
                        Tentar novamente
                    </Button>
                )}
            </Card>
        );
    }

    const own = categories.filter((category) => !category.defaultCategory);
    const sections = [
        { title: "Minhas categorias", items: own.filter((category) => category.active) },
        { title: "Inativas", items: own.filter((category) => !category.active) },
        { title: "Padrão do sistema", items: categories.filter((category) => category.defaultCategory) },
    ];

    return (
        <>
            <Button type="button" className="self-start" onClick={() => setEditing(null)}>
                Nova categoria
            </Button>

            {sections.map(({ title, items }) => {
                if (title !== "Minhas categorias" && items.length === 0) return null;
                return (
                    <Card key={title} className="flex flex-col gap-2">
                        <h2 className="text-lg font-medium text-(--color-dark)">{title}</h2>
                        {items.length === 0 && (
                            <p className="text-sm text-(--color-muted)">Você ainda não criou categorias.</p>
                        )}
                        <ul className="flex flex-col divide-y divide-(--color-border)">
                            {items.map((category) => {
                                const Icon = getCategoryIcon(category.icon);
                                return (
                                    <li key={category.id} className="flex flex-wrap items-center gap-x-2 gap-y-1 py-2">
                                        <Icon className="w-5 h-5 shrink-0 text-(--color-primary)" aria-hidden="true" />
                                        <span className="flex min-w-0 flex-1 flex-col">
                                            <span className="break-words text-(--color-dark)">{category.name}</span>
                                            <span className="text-xs text-(--color-muted)">
                                                {KIND_LABEL[category.kind]}
                                            </span>
                                        </span>
                                        {!category.defaultCategory && category.active && (
                                            <>
                                                <button
                                                    type="button"
                                                    className={ICON_BUTTON}
                                                    aria-label={`Editar ${category.name}`}
                                                    onClick={() => setEditing(category)}
                                                >
                                                    <Pencil className="w-4 h-4" aria-hidden="true" />
                                                </button>
                                                <button
                                                    type="button"
                                                    className={ICON_BUTTON}
                                                    aria-label={`Excluir ${category.name}`}
                                                    onClick={() => setDeleting(category)}
                                                >
                                                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                                                </button>
                                            </>
                                        )}
                                        {!category.defaultCategory && !category.active && (
                                            <Button
                                                type="button"
                                                variant="secondary"
                                                disabled={isBusy}
                                                onClick={() => void reactivate(category)}
                                            >
                                                Reativar
                                            </Button>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </Card>
                );
            })}

            {editing !== undefined && (
                <CategoryFormModal category={editing} onClose={closeForm} onSaved={handleSaved} />
            )}
            <ConfirmModal
                isOpen={deleting !== null}
                title="Excluir categoria?"
                description={`"${deleting?.name}" será excluída. Se já houver lançamentos nela, ficará apenas inativa.`}
                isConfirming={isBusy}
                onConfirm={() => void handleDelete()}
                onCancel={closeDelete}
            />
        </>
    );
}
