import { useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { profileService, type InvestorProfile } from "@/features/investimentos/services/profile.service";
import { missingCount, QUESTIONS, toAnswers, type Draft } from "@/features/investimentos/utils/profile";

interface ProfileFormProps {
    initial: Draft;
    onSaved: (profile: InvestorProfile) => void;
    /** Ausente quando não há resultado anterior para voltar. */
    onCancel?: () => void;
}

export default function ProfileForm({ initial, onSaved, onCancel }: ProfileFormProps) {
    const [draft, setDraft] = useState<Draft>(initial);
    const [isSaving, setIsSaving] = useState(false);
    const [failed, setFailed] = useState(false);
    const missing = missingCount(draft);

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        const answers = toAnswers(draft);
        if (!answers || isSaving) return;
        setIsSaving(true);
        setFailed(false);
        try {
            onSaved(await profileService.save(answers));
        } catch {
            // As respostas continuam na tela para uma nova tentativa.
            setFailed(true);
            setIsSaving(false);
        }
    };

    return (
        <form noValidate onSubmit={submit} className="flex flex-col gap-3 pb-1">
            {QUESTIONS.map(({ field, title, options }, index) => (
                <Card key={field}>
                    <fieldset disabled={isSaving}>
                        <legend className="mb-3 text-base font-medium text-(--color-dark)">{title}</legend>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                            {options.map(([value, label]) => (
                                <label
                                    key={value}
                                    className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-(--radius-md) border p-3 text-sm text-(--color-dark) has-focus-visible:outline has-focus-visible:outline-2 has-focus-visible:outline-(--color-primary) ${
                                        draft[field] === value
                                            ? "border-(--color-primary) bg-(--color-primary)/15"
                                            : "border-(--color-border)"
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name={field}
                                        value={value}
                                        autoFocus={index === 0 && value === options[0][0]}
                                        checked={draft[field] === value}
                                        onChange={() => setDraft((current) => ({ ...current, [field]: value }))}
                                        className="size-4 shrink-0 appearance-none rounded-(--radius-full) border border-(--color-border-strong) checked:border-[5px] checked:border-(--color-primary)"
                                    />
                                    {label}
                                </label>
                            ))}
                        </div>
                    </fieldset>
                </Card>
            ))}

            <p role="status" className="text-sm text-(--color-muted)">
                {missing === 0 ? "Tudo respondido." : missing === 1 ? "Falta 1 resposta." : `Faltam ${missing} respostas.`}
            </p>
            {failed && (
                <p role="alert" className="text-sm text-(--color-danger-text)">
                    Não foi possível salvar. Suas respostas continuam aqui; tente novamente.
                </p>
            )}
            <div className="flex gap-3">
                <Button type="submit" disabled={missing > 0 || isSaving}>
                    {isSaving ? "Salvando..." : "Ver meu perfil"}
                </Button>
                {onCancel && (
                    <Button type="button" variant="secondary" onClick={onCancel} disabled={isSaving}>
                        Cancelar
                    </Button>
                )}
            </div>
        </form>
    );
}
