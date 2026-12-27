import { useState, type FormEvent } from "react";
import axios from "axios";
import Button from "@/components/ui/Button";
import IconPicker from "@/components/ui/IconPicker";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import Select from "@/components/ui/Select";
import { categoryService } from "@/features/configuracoes/services/category.service";
import { KIND_LABEL } from "@/features/configuracoes/utils/categoryKind";
import type { Category, CategoryKind } from "@/features/transacoes/types/transaction";
import { notifyError } from "@/lib/notify";

const TITLE_ID = "category-form-title";

interface CategoryFormModalProps {
    /** `null` cria uma categoria nova. */
    category: Category | null;
    /** Precisa ser estável: o Modal refaz o foco quando muda. */
    onClose: () => void;
    onSaved: () => void;
}

export default function CategoryFormModal({ category, onClose, onSaved }: CategoryFormModalProps) {
    const [name, setName] = useState(category?.name ?? "");
    const [icon, setIcon] = useState(category?.icon ?? "tag");
    const [kind, setKind] = useState<CategoryKind>(category?.kind ?? "EXPENSE");
    const [error, setError] = useState<string | undefined>();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        const trimmed = name.trim();
        if (!trimmed) {
            setError("Informe o nome da categoria.");
            return;
        }
        setIsSubmitting(true);
        try {
            if (category) await categoryService.update(category.id, { name: trimmed, icon });
            else await categoryService.create({ name: trimmed, icon, kind });
            onSaved();
        } catch (failure) {
            if (axios.isAxiosError(failure) && failure.response?.status === 409) {
                setError("Já existe uma categoria ativa com esse nome.");
            } else {
                notifyError("Não foi possível salvar a categoria. Tente novamente.");
            }
            setIsSubmitting(false);
        }
    };

    return (
        <Modal isOpen onClose={onClose} titleId={TITLE_ID}>
            <form onSubmit={handleSubmit} className="flex flex-col gap-(--space-form-gap)">
                <h2 id={TITLE_ID} className="text-lg font-medium text-(--color-dark)">
                    {category ? "Editar categoria" : "Nova categoria"}
                </h2>
                <Input
                    name="categoryName"
                    label="Nome"
                    maxLength={100}
                    value={name}
                    onChange={(e) => {
                        setName(e.target.value);
                        setError(undefined);
                    }}
                    error={error}
                    wrapperClassName="flex flex-col gap-[5px] w-full"
                />
                {category ? (
                    <p className="text-sm text-(--color-muted)">
                        Tipo: {KIND_LABEL[category.kind]} (não pode ser alterado)
                    </p>
                ) : (
                    <Select
                        name="categoryKind"
                        label="Tipo"
                        value={kind}
                        onChange={(e) => setKind(e.target.value as CategoryKind)}
                        options={Object.entries(KIND_LABEL).map(([value, label]) => ({ value, label }))}
                        wrapperClassName="w-full"
                    />
                )}
                <IconPicker value={icon} onChange={setIcon} />
                <div className="flex justify-end gap-3">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
                        Cancelar
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? "Salvando..." : "Salvar"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
