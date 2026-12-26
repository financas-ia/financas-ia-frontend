import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import type { useTwoFactor } from "@/features/perfil/hooks/useTwoFactor";

interface TwoFactorFormProps {
    form: ReturnType<typeof useTwoFactor>;
    mode: "enable" | "disable";
    /** Ação secundária da primeira etapa (ex.: "Agora não" no convite). */
    onCancel?: () => void;
    cancelLabel?: string;
}

const FIELD_WRAPPER = "flex flex-col gap-[5px] w-full max-w-none";

export default function TwoFactorForm({ form, mode, onCancel, cancelLabel = "Cancelar" }: TwoFactorFormProps) {
    if (mode === "enable" && form.step === "code") {
        return (
            <form onSubmit={form.confirmCode} className="flex flex-col gap-(--space-form-gap)" noValidate>
                <p className="text-sm text-(--color-muted)">
                    Enviamos um código de 6 dígitos para o seu e-mail. Ele vale por 10 minutos.
                </p>
                <Input
                    name="twoFactorCode"
                    label="Código de verificação"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={form.code}
                    onChange={(event) => form.changeCode(event.target.value)}
                    error={form.error}
                    wrapperClassName={FIELD_WRAPPER}
                />
                <div className="flex gap-3">
                    <Button type="button" variant="secondary" onClick={form.reset} disabled={form.isSubmitting}>
                        Voltar
                    </Button>
                    <Button type="submit" disabled={form.isSubmitting}>
                        {form.isSubmitting ? "Confirmando..." : "Confirmar"}
                    </Button>
                </div>
            </form>
        );
    }

    const submitLabel = mode === "enable" ? "Ativar" : "Desativar";

    return (
        <form
            onSubmit={mode === "enable" ? form.requestCode : form.disable}
            className="flex flex-col gap-(--space-form-gap)"
            noValidate
        >
            <Input
                name={`twoFactorPassword-${mode}`}
                label="Senha atual"
                type="password"
                autoComplete="current-password"
                value={form.password}
                onChange={(event) => form.changePassword(event.target.value)}
                error={form.error}
                wrapperClassName={FIELD_WRAPPER}
            />
            <div className="flex gap-3">
                {onCancel && (
                    <Button type="button" variant="secondary" onClick={onCancel} disabled={form.isSubmitting}>
                        {cancelLabel}
                    </Button>
                )}
                <Button type="submit" disabled={form.isSubmitting}>
                    {form.isSubmitting ? "Aguarde..." : submitLabel}
                </Button>
            </div>
        </form>
    );
}
