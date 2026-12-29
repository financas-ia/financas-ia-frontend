import { useState } from "react";
import { Landmark } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import { searchInstitutions, type Institution } from "@/features/orcamentos/utils/institutions";

const TITLE_ID = "institution-picker-title";

interface InstitutionPickerProps {
    institutions: Institution[];
    /** `undefined` abre a lista completa da janela de conexão. */
    onSelect: (institutionId?: number) => void;
    onClose: () => void;
}

export default function InstitutionPicker({ institutions, onSelect, onClose }: InstitutionPickerProps) {
    const [query, setQuery] = useState("");
    const results = searchInstitutions(institutions, query);

    return (
        <Modal isOpen onClose={onClose} titleId={TITLE_ID}>
            <div className="flex flex-col gap-4">
                <div>
                    <h2 id={TITLE_ID} className="text-lg font-medium text-(--color-dark)">Escolha seu banco</h2>
                    <p className="text-sm text-(--color-muted)">
                        A senha é digitada na próxima etapa, na janela segura da Pluggy.
                    </p>
                </div>
                <Input
                    name="institution"
                    label="Buscar banco"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    onClear={() => setQuery("")}
                />
                <ul className="grid max-h-[40dvh] grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">
                    {results.map((item) => (
                        <li key={item.id}>
                            <button
                                type="button"
                                onClick={() => onSelect(item.id)}
                                className="flex h-full w-full flex-col items-center gap-2 rounded-(--radius-md) border border-(--color-border) p-3 text-center hover:border-(--color-primary) hover:bg-(--color-primary)/5 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--color-primary)"
                            >
                                {item.imageUrl ? (
                                    <img src={item.imageUrl} alt="" loading="lazy" className="h-9 w-9 rounded-(--radius-md) object-contain" />
                                ) : (
                                    <Landmark className="h-9 w-9 text-(--color-primary)" aria-hidden="true" />
                                )}
                                <span className="text-xs font-medium break-words text-(--color-dark)">{item.name}</span>
                                {item.isBusiness && <span className="text-xs text-(--color-muted)">Empresa</span>}
                            </button>
                        </li>
                    ))}
                </ul>
                {results.length === 0 && (
                    <p role="status" className="text-sm text-(--color-muted)">Nenhum banco encontrado com esse nome.</p>
                )}
                <div className="flex flex-wrap justify-between gap-3">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button>
                    <Button type="button" variant="secondary" onClick={() => onSelect()}>Ver todas as opções</Button>
                </div>
            </div>
        </Modal>
    );
}
