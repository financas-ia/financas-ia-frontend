import Card from "@/components/ui/Card";
import PasswordStrength from "@/features/auth/components/ui/PasswordStrength";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { useChangePasswordForm } from "@/features/perfil/hooks/useChangePasswordForm";

export default function ChangePasswordForm() {
    const { values, errors, isSubmitting, handleChange, handleSubmit } = useChangePasswordForm();

    return (
        <Card className="flex flex-col gap-(--space-form-gap)">
            <h2 className="text-lg font-medium text-(--color-dark)">Alterar senha</h2>

            <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-(--space-form-gap)">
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
                    name="newPassword"
                    label="Nova senha"
                    type="password"
                    autoComplete="new-password"
                    value={values.newPassword}
                    onChange={(e) => handleChange("newPassword", e.target.value)}
                    error={errors.newPassword}
                    wrapperClassName="flex flex-col gap-[5px] w-full max-w-none"
                />
                <PasswordStrength password={values.newPassword} />

                <Input
                    name="confirmNewPassword"
                    label="Confirmar nova senha"
                    type="password"
                    autoComplete="new-password"
                    value={values.confirmNewPassword}
                    onChange={(e) => handleChange("confirmNewPassword", e.target.value)}
                    error={errors.confirmNewPassword}
                    wrapperClassName="flex flex-col gap-[5px] w-full max-w-none"
                />

                <Button type="submit" variant="primary" className="self-start" disabled={isSubmitting}>
                    {isSubmitting ? "Alterando..." : "Alterar senha"}
                </Button>
            </form>
        </Card>
    );
}
