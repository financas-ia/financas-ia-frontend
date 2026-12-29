import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { isAxiosError } from "axios";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import LoadError from "@/features/investimentos/components/LoadError";
import { useRemote } from "@/features/investimentos/hooks/useRemote";
import UncategorizedGroupCard from "@/features/transacoes/components/UncategorizedGroupCard";
import { useCategories } from "@/features/transacoes/hooks/useCategories";
import { transactionService } from "@/features/transacoes/services/transaction.service";
import {
    uncategorizedService,
    type Assignment,
    type UncategorizedGroup,
} from "@/features/transacoes/services/uncategorized.service";
import { isCategoryCompatible } from "@/features/transacoes/utils/categories";
import {
    APPLY_LIMIT,
    EMPTY_CHOICE,
    countIds,
    onlyApplied,
    toAssignments,
    type GroupChoice,
} from "@/features/transacoes/utils/organize";
import { resultMessage } from "@/features/transacoes/utils/similar";

interface Done {
    message: string;
    /** Vazio depois de desfeito ou quando nada mudou. */
    undo: Assignment[];
}

export default function OrganizarOutrosPage() {
    const [page, setPage] = useState(0);
    const [choices, setChoices] = useState<Record<string, GroupChoice>>({});
    const [busy, setBusy] = useState<"suggest" | "apply" | "undo" | null>(null);
    const [notice, setNotice] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [done, setDone] = useState<Done | null>(null);
    const { categories } = useCategories();
    const fetchGroups = useCallback(() => uncategorizedService.groups(page), [page]);
    const { data, isLoading, failed, retry } = useRemote(fetchGroups);

    const groups = data?.content ?? [];
    const othersId = categories.find((category) => category.defaultCategory && category.name === "Outros")?.id;
    const chosen = groups.filter((group) => choices[group.sampleTransactionId]?.categoryId);

    const update = (id: string, patch: Partial<GroupChoice>) =>
        setChoices((previous) => ({ ...previous, [id]: { ...EMPTY_CHOICE, ...previous[id], ...patch } }));

    /** Lista do grupo; em descrição arriscada nada vem marcado. */
    const load = async (group: UncategorizedGroup) => {
        const id = group.sampleTransactionId;
        try {
            const { items, preselected } = await transactionService.similar(id);
            const selected = new Set(preselected && !group.caution ? items.map((item) => item.id) : []);
            update(id, { items, selected, failed: false });
            return { items, selected };
        } catch (failure) {
            update(id, { failed: true });
            throw failure;
        }
    };

    const openList = (group: UncategorizedGroup) => {
        update(group.sampleTransactionId, { open: true, failed: false });
        if (!choices[group.sampleTransactionId]?.items) load(group).catch(() => {});
    };

    const toggleList = (group: UncategorizedGroup) => {
        if (choices[group.sampleTransactionId]?.open) update(group.sampleTransactionId, { open: false });
        else openList(group);
    };

    const chooseCategory = (group: UncategorizedGroup, categoryId: string) => {
        setError(null);
        update(group.sampleTransactionId, { categoryId, future: false });
        if (categoryId && group.caution) openList(group);
    };

    const toggleItem = (id: string, itemId: string) => {
        const selected = new Set(choices[id]?.selected);
        if (!selected.delete(itemId)) selected.add(itemId);
        update(id, { selected });
    };

    const goTo = (next: number) => {
        setPage(next);
        setChoices({});
        setNotice(null);
        setError(null);
    };

    const reload = () => {
        setChoices({});
        if (page > 0) setPage(0);
        else retry();
    };

    const suggest = async () => {
        setBusy("suggest");
        setNotice(null);
        try {
            const pending = groups.filter((group) => !choices[group.sampleTransactionId]?.categoryId);
            const result = await uncategorizedService.suggest(pending.map((group) => group.sampleTransactionId));
            let filled = 0;
            for (const { sampleTransactionId, suggestion } of result.suggestions) {
                const group = pending.find((item) => item.sampleTransactionId === sampleTransactionId);
                if (!group || !suggestion) continue;
                filled++;
                chooseCategory(group, suggestion.categoryId);
            }
            const summary = filled === 1 ? "1 sugestão preenchida." : `${filled} sugestões preenchidas.`;
            setNotice(
                result.aiAvailable
                    ? `${summary} Confira antes de confirmar.`
                    : `${summary} As demais sugestões estão indisponíveis agora; escolha manualmente.`,
            );
        } catch (failure) {
            setNotice(
                isAxiosError(failure) && failure.response?.status === 429
                    ? "Limite de sugestões atingido por enquanto. Escolha manualmente ou tente mais tarde."
                    : "Sugestões indisponíveis agora. Escolha as categorias manualmente.",
            );
        }
        setBusy(null);
    };

    const apply = async () => {
        setBusy("apply");
        setError(null);
        setDone(null);
        try {
            const parts: Assignment[] = [];
            const rules: { sample: string; categoryId: string }[] = [];
            for (const group of chosen) {
                const choice = choices[group.sampleTransactionId]!;
                const list =
                    choice.items && choice.selected
                        ? { items: choice.items, selected: choice.selected }
                        : await load(group);
                const ids = list.items.filter((item) => list.selected.has(item.id)).map((item) => item.id);
                parts.push({ categoryId: choice.categoryId, transactionIds: ids });
                if (choice.future && ids.length > 0) {
                    rules.push({ sample: group.sampleTransactionId, categoryId: choice.categoryId });
                }
            }
            const assignments = toAssignments(parts);
            const total = countIds(assignments);
            if (total === 0) {
                setError("Nenhum lançamento marcado. Marque na lista os que vão mudar.");
            } else if (total > APPLY_LIMIT) {
                setError(`São ${total} lançamentos e o limite é ${APPLY_LIMIT} por vez. Confirme menos grupos.`);
            } else {
                const result = await uncategorizedService.apply(assignments);
                const saved = await Promise.allSettled(
                    rules.map((rule) => transactionService.authorizeRule(rule.sample, rule.categoryId)),
                );
                const refused = saved.filter((item) => item.status === "rejected").length;
                setDone({
                    message:
                        resultMessage(result.applied, result.skipped) +
                        (refused > 0 ? ` ${refused === 1 ? "1 regra não foi salva." : `${refused} regras não foram salvas.`}` : ""),
                    undo: onlyApplied(assignments, result.appliedIds),
                });
                reload();
            }
        } catch {
            setError("Não foi possível aplicar. Nada foi alterado; tente novamente.");
        }
        setBusy(null);
    };

    const undo = async () => {
        if (!done) return;
        setBusy("undo");
        setError(null);
        try {
            const result = await uncategorizedService.undo(done.undo);
            const count = result.applied === 1 ? "1 lançamento voltou" : `${result.applied} lançamentos voltaram`;
            setDone({ message: `${count} para Outros. As regras criadas continuam em Configurações.`, undo: [] });
            reload();
        } catch {
            setError("Não foi possível desfazer. Tente novamente.");
        }
        setBusy(null);
    };

    const renderGroups = () => {
        if (failed) return <LoadError message="Não foi possível carregar os grupos." onRetry={retry} />;
        if (isLoading || !data) {
            return (
                <p role="status" className="text-sm text-(--color-muted)">
                    Carregando grupos...
                </p>
            );
        }
        if (groups.length === 0) {
            return <p className="text-sm text-(--color-muted)">Nada para organizar em Outros.</p>;
        }
        return (
            <>
                <p className="text-sm text-(--color-muted)">
                    Escolha a categoria de cada grupo, do maior para o menor. Nada muda antes de confirmar.
                    {data.truncated && " Só os lançamentos mais recentes foram analisados."}
                </p>
                <Button
                    type="button"
                    variant="secondary"
                    className="self-start"
                    disabled={busy !== null || chosen.length === groups.length}
                    onClick={() => void suggest()}
                >
                    {busy === "suggest" ? "Buscando sugestões..." : "Sugerir categorias"}
                </Button>
                {notice && (
                    <p role="status" className="text-sm text-(--color-dark)">
                        {notice}
                    </p>
                )}

                {groups.map((group) => (
                    <UncategorizedGroupCard
                        key={group.sampleTransactionId}
                        group={group}
                        choice={choices[group.sampleTransactionId] ?? EMPTY_CHOICE}
                        categories={categories.filter(
                            (category) => category.active && isCategoryCompatible(category, group.type),
                        )}
                        othersId={othersId}
                        disabled={busy !== null}
                        onCategory={(categoryId) => chooseCategory(group, categoryId)}
                        onFuture={(future) => update(group.sampleTransactionId, { future })}
                        onToggleList={() => toggleList(group)}
                        onToggleItem={(itemId) => toggleItem(group.sampleTransactionId, itemId)}
                    />
                ))}

                {data.totalPages > 1 && (
                    <div className="flex items-center justify-between gap-3 text-sm text-(--color-muted)">
                        <Button type="button" variant="secondary" disabled={page === 0 || busy !== null} onClick={() => goTo(page - 1)}>
                            Anterior
                        </Button>
                        <span>
                            Página {page + 1} de {data.totalPages}
                        </span>
                        <Button
                            type="button"
                            variant="secondary"
                            disabled={page + 1 >= data.totalPages || busy !== null}
                            onClick={() => goTo(page + 1)}
                        >
                            Próxima
                        </Button>
                    </div>
                )}

                <Button type="button" disabled={chosen.length === 0 || busy !== null} onClick={() => void apply()}>
                    {busy === "apply"
                        ? "Aplicando..."
                        : chosen.length === 1
                          ? "Confirmar 1 grupo"
                          : `Confirmar ${chosen.length} grupos`}
                </Button>
            </>
        );
    };

    return (
        <div className="flex flex-col gap-4 md:p-8 max-w-2xl mx-auto w-full">
            <Link to="/transacoes" className="self-start text-sm underline text-(--color-primary-text)">
                Voltar aos lançamentos
            </Link>
            <h1 className="text-2xl font-medium text-(--color-dark)">Organizar Outros</h1>

            {done && (
                <Card className="flex flex-wrap items-center justify-between gap-3">
                    <p role="status" className="text-sm text-(--color-dark)">
                        {done.message}
                    </p>
                    {done.undo.length > 0 && (
                        <Button type="button" variant="secondary" disabled={busy !== null} onClick={() => void undo()}>
                            {busy === "undo" ? "Desfazendo..." : "Desfazer"}
                        </Button>
                    )}
                </Card>
            )}

            {renderGroups()}

            {error && (
                <p role="alert" className="text-sm text-(--color-danger)">
                    {error}
                </p>
            )}
        </div>
    );
}
