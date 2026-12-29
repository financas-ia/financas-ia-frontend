import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Select from "@/components/ui/Select";
import { formatCurrencyBRL, formatDateBR } from "@/features/transacoes/utils/format";
import { CAUTION_TEXT } from "@/features/transacoes/utils/similar";
import type { GroupChoice } from "@/features/transacoes/utils/organize";
import { TRANSACTION_TYPE_LABEL, type Category } from "@/features/transacoes/types/transaction";
import type { UncategorizedGroup } from "@/features/transacoes/services/uncategorized.service";

const CHECKBOX = "size-5 shrink-0 accent-(--color-primary)";
const LINK = "self-start min-h-11 md:min-h-0 text-sm underline text-(--color-primary-text)";

interface UncategorizedGroupCardProps {
    group: UncategorizedGroup;
    choice: GroupChoice;
    categories: Category[];
    /** "Outros": escolher é manter como está, sem perguntar de novo. */
    othersId: string | undefined;
    disabled: boolean;
    onCategory: (categoryId: string) => void;
    onFuture: (future: boolean) => void;
    onToggleList: () => void;
    onToggleItem: (id: string) => void;
}

export default function UncategorizedGroupCard({
    group,
    choice,
    categories,
    othersId,
    disabled,
    onCategory,
    onFuture,
    onToggleList,
    onToggleItem,
}: UncategorizedGroupCardProps) {
    const { categoryId, items, selected } = choice;
    const canRepeat = !group.caution && categoryId !== "" && categoryId !== othersId;
    const suggestion = group.suggestion;

    return (
        <Card className="flex flex-col gap-3">
            <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                <h2 className="min-w-0 break-words font-medium text-(--color-dark)">{group.description}</h2>
                <Badge variant={group.type === "CREDIT" ? "success" : "danger"}>
                    {TRANSACTION_TYPE_LABEL[group.type]}
                </Badge>
            </div>
            <p className="text-sm text-(--color-muted)">
                {group.count === 1 ? "1 lançamento" : `${group.count} lançamentos`} ·{" "}
                {formatCurrencyBRL(Math.abs(group.totalAmount))} · {formatDateBR(group.firstDate)}
                {group.count > 1 && ` a ${formatDateBR(group.lastDate)}`}
            </p>
            {group.caution && (
                <p className="text-sm text-(--color-dark) bg-(--color-background)/60 rounded-(--radius-md) p-3">
                    {CAUTION_TEXT[group.caution]} Marque na lista os lançamentos que vão mudar.
                </p>
            )}

            <Select
                label={`Categoria de ${group.description}`}
                value={categoryId}
                onChange={onCategory}
                disabled={disabled}
                wrapperClassName="w-full"
                options={[
                    { value: "", label: "Não mudar" },
                    ...categories.map((category) => ({
                        value: category.id,
                        label: category.id === othersId ? "Manter em Outros" : category.name,
                    })),
                ]}
            />
            {suggestion && suggestion.categoryId !== categoryId && (
                <button type="button" className={LINK} disabled={disabled} onClick={() => onCategory(suggestion.categoryId)}>
                    Usar {suggestion.categoryName}, como da última vez
                </button>
            )}

            <button type="button" className={LINK} aria-expanded={choice.open} onClick={onToggleList}>
                {choice.open ? "Ocultar lançamentos" : "Ver lançamentos"}
            </button>
            {choice.open && !items && (
                <p role={choice.failed ? "alert" : "status"} className="text-sm text-(--color-muted)">
                    {choice.failed ? "Não foi possível carregar os lançamentos." : "Carregando lançamentos..."}
                </p>
            )}
            {choice.open && items && (
                <ul className="max-h-[35dvh] overflow-y-auto flex flex-col divide-y divide-(--color-border)">
                    {items.map((item) => (
                        <li key={item.id}>
                            <label className="flex items-center gap-3 py-2 min-h-11 cursor-pointer">
                                <input
                                    type="checkbox"
                                    className={CHECKBOX}
                                    checked={selected?.has(item.id) ?? false}
                                    disabled={disabled}
                                    onChange={() => onToggleItem(item.id)}
                                />
                                <span className="min-w-0 flex-1 truncate text-sm text-(--color-muted)">
                                    {formatDateBR(item.date)}
                                    {item.account && ` · ${item.account}`}
                                </span>
                                <span className="text-sm tabular-nums text-(--color-dark)">
                                    {formatCurrencyBRL(item.amount)}
                                </span>
                            </label>
                        </li>
                    ))}
                </ul>
            )}

            {canRepeat && (
                <label className="flex items-center gap-3 min-h-11 cursor-pointer text-sm text-(--color-dark)">
                    <input
                        type="checkbox"
                        className={CHECKBOX}
                        checked={choice.future}
                        disabled={disabled}
                        onChange={(e) => onFuture(e.target.checked)}
                    />
                    Aplicar também às próximas importações
                </label>
            )}
        </Card>
    );
}
