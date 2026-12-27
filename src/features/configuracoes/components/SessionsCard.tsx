import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Modal from "@/components/ui/Modal";
import { accountSettingsService } from "@/features/configuracoes/services/account.service";
import { clearSession } from "@/lib/auth";
import { notifyError } from "@/lib/notify";

const TITLE_ID = "logout-all-title";

export default function SessionsCard() {
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const close = useCallback(() => setIsOpen(false), []);

    const confirm = async () => {
        setIsSubmitting(true);
        try {
            await accountSettingsService.logoutAll();
        } catch {
            notifyError("Não foi possível encerrar as sessões. Tente novamente.");
            setIsSubmitting(false);
            return;
        }
        clearSession();
        toast.success("Sessões encerradas. Em outros aparelhos o acesso pode continuar por até 10 minutos.", {
            autoClose: 10000,
        });
        navigate("/login", { replace: true });
    };

    return (
        <Card className="flex flex-col gap-(--space-form-gap)">
            <h2 className="text-lg font-medium text-(--color-dark)">Sessões</h2>
            <p className="text-sm text-(--color-muted)">
                Perdeu um aparelho ou entrou em um computador que não é seu? Encerre o acesso em todos eles.
            </p>
            <Button type="button" variant="secondary" className="self-start" onClick={() => setIsOpen(true)}>
                Sair de todos os aparelhos
            </Button>

            <Modal isOpen={isOpen} onClose={close} titleId={TITLE_ID}>
                <div className="flex flex-col gap-(--space-form-gap)">
                    <h2 id={TITLE_ID} className="text-lg font-medium text-(--color-dark)">
                        Sair de todos os aparelhos?
                    </h2>
                    <p className="text-sm text-(--color-muted)">
                        Você também sairá deste aparelho e precisará entrar novamente. Nos outros, o acesso pode
                        continuar por até 10 minutos.
                    </p>
                    <div className="flex justify-end gap-3">
                        <Button type="button" variant="secondary" onClick={close} disabled={isSubmitting}>
                            Cancelar
                        </Button>
                        <Button type="button" tone="danger" onClick={() => void confirm()} disabled={isSubmitting}>
                            {isSubmitting ? "Encerrando..." : "Sair de todos"}
                        </Button>
                    </div>
                </div>
            </Modal>
        </Card>
    );
}
