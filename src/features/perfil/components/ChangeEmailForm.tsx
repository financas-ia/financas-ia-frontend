import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { useChangeEmailForm } from "@/features/perfil/hooks/useChangeEmailForm";

interface ChangeEmailFormProps {
    currentEmail: string;
}

export default function ChangeEmailForm({ currentEmail }: ChangeEmailFormProps) {
    const { step, values, errors, isSubmitting, handleChange, handleRequestCode, handleConfirmCode, cancel } =
        useChangeEmailForm(currentEmail);

    return (
        <Card className="flex flex-col gap-(--space-form-gap)">
            <h2 className="text-lg font-medium text-(--color-dark)">Alterar e-mail</h2>

            {step === 0 ? (
                <form noValidate onSubmit={handleRequestCode} className="flex flex-col gap-(--space-form-gap)">
                    <Input
                        name="currentPassword"
                        label="Senha atual"
                        type="password"
                        autoComplete="current-password"
                        value={values.currentPassword}
                        onChange={(e) => handleChange("currentPassword", e.target.value)}
                        error={errors.currentPassword}
                        wrapperClassName="flex flex-col gap-[5px] w-full max-w-none"
                    />

                    <Input
                        name="newEmail"
                        label="Novo e-mail"
                        type="email"
                        autoComplete="email"
                        value={values.newEmail}
                        onChange={(e) => handleChange("newEmail", e.target.value)}
                        error={errors.newEmail}
                        wrapperClassName="flex flex-col gap-[5px] w-full max-w-none"
                    />

                    <Button type="submit" variant="primary" className="self-start" disabled={isSubmitting}>
                        {isSubmitting ? "Enviando..." : "Enviar código de confirmação"}
                    </Button>
                </form>
            ) : (
                <form noValidate onSubmit={handleConfirmCode} className="flex flex-col gap-(--space-form-gap)">
                    <p className="text-sm text-(--color-muted)">
                        Enviamos um código para <strong>{values.newEmail}</strong>. Informe-o abaixo para confirmar a troca.
                        Ao confirmar, você precisará entrar novamente com o novo e-mail.
                    </p>

                    <Input
                        name="code"
                        label="Código de confirmação"
                        type="text"
                        inputMode="numeric"
                        value={values.code}
                        onChange={(e) => handleChange("code", e.target.value)}
                        error={errors.code}
                        wrapperClassName="flex flex-col gap-[5px] w-full max-w-none"
                    />

                    <div className="flex gap-3">
                        <Button type="button" variant="secondary" onClick={cancel} disabled={isSubmitting}>
                            Cancelar
                        </Button>
                        <Button type="submit" variant="primary" disabled={isSubmitting}>
                            {isSubmitting ? "Confirmando..." : "Confirmar"}
                        </Button>
                    </div>
                </form>
            )}
        </Card>
    );
}
