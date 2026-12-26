import { useState } from "react";
import Card from "@/components/ui/Card";
import TwoFactorForm from "@/features/perfil/components/TwoFactorForm";
import { useTwoFactor } from "@/features/perfil/hooks/useTwoFactor";

export default function SecurityCard({ userId }: { userId: string }) {
    const form = useTwoFactor(userId);
    // Só usado quando o estado é desconhecido: o usuário diz que já tinha ativado.
    const [wantsDisable, setWantsDisable] = useState(false);
    const mode = form.enabled === true || (form.enabled === null && wantsDisable) ? "disable" : "enable";

    const status = form.enabled === null ? "" : form.enabled ? "Ativada. " : "Desativada. ";

    return (
        <Card className="flex flex-col gap-(--space-form-gap)">
            <h2 className="text-lg font-medium text-(--color-dark)">Verificação em duas etapas</h2>
            <p className="text-sm text-(--color-muted)">
                <strong className="text-(--color-dark)">{status}</strong>
                Além da senha, o login pede um código enviado para o seu e-mail.
            </p>

            <TwoFactorForm form={form} mode={mode} />

            {form.enabled === null && form.step === "password" && (
                <button
                    type="button"
                    onClick={() => {
                        form.reset();
                        setWantsDisable((current) => !current);
                    }}
                    className="self-start text-sm text-(--color-primary) hover:underline underline-offset-4"
                >
                    {wantsDisable ? "Quero ativar" : "Já ativei e quero desativar"}
                </button>
            )}
        </Card>
    );
}
