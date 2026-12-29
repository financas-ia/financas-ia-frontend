import { useCallback, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import { accountSettingsService } from "@/features/configuracoes/services/account.service";
import { getApiErrorMessage, getTooManyAttemptsMessage } from "@/lib/apiError";
import { clearSession } from "@/lib/auth";

const TITLE_ID = "delete-account-title";

export default function DeleteAccountCard() {
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | undefined>();
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Referência estável: o Modal refaz o foco sempre que `onClose` muda.
    const close = useCallback(() => {
        setIsOpen(false);
        setPassword("");
        setError(undefined);
    }, []);

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        if (!password) {
            setError("Informe sua senha atual.");
            return;
        }
        setIsSubmitting(true);
        setError(undefined);
        try {
            await accountSettingsService.deleteAccount(password);
        } catch (failure) {
            setError(
                getTooManyAttemptsMessage(failure) ??
                    getApiErrorMessage(failure, "Não foi possível excluir a conta. Tente novamente.", {
                        "Current password is incorrect": "Senha atual incorreta.",
                    })
            );
            setIsSubmitting(false);
            return;
        }
        clearSession();
        toast.success("Exclusão agendada. Para cancelar, entre na sua conta nos próximos 30 dias.", {
            autoClose: 15000,
        });
        navigate("/login", { replace: true });
    };

    return (
        <Card className="flex flex-col gap-(--space-form-gap)">
            <h2 className="text-lg font-medium text-(--color-dark)">Excluir conta</h2>
            <p className="text-sm text-(--color-muted)">
                A conta é bloqueada na hora e a foto é removida. Os dados pessoais e financeiros são apagados depois de
                30 dias. Se você entrar novamente nesse prazo, a exclusão é cancelada.
            </p>
            <Button type="button" tone="danger" className="self-start" onClick={() => setIsOpen(true)}>
                Excluir minha conta
            </Button>

            <Modal isOpen={isOpen} onClose={close} titleId={TITLE_ID}>
                <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-(--space-form-gap)">
                    <h2 id={TITLE_ID} className="text-lg font-medium text-(--color-dark)">
                        Excluir sua conta?
                    </h2>
                    <p className="text-sm text-(--color-muted)">
                        Você sairá agora. Depois de 30 dias sem entrar, os dados são apagados e não podem ser
                        recuperados.
                    </p>
                    <Input
                        name="deletePassword"
                        label="Senha atual"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value);
                            setError(undefined);
                        }}
                        error={error}
                        wrapperClassName="flex flex-col gap-[5px] w-full max-w-none"
                    />
                    <div className="flex justify-end gap-3">
                        <Button type="button" variant="secondary" onClick={close} disabled={isSubmitting}>
                            Cancelar
                        </Button>
                        <Button type="submit" tone="danger" disabled={isSubmitting}>
                            {isSubmitting ? "Excluindo..." : "Excluir conta"}
                        </Button>
                    </div>
                </form>
            </Modal>
        </Card>
    );
}
