import { useCallback, useState } from "react";
import { ShieldCheck } from "lucide-react";
import Modal from "@/components/ui/Modal";
import TwoFactorForm from "@/features/perfil/components/TwoFactorForm";
import { useTwoFactor } from "@/features/perfil/hooks/useTwoFactor";
import { dismissInvite, shouldInvite } from "@/lib/twoFactor";

const TITLE_ID = "two-factor-invite-title";

/** Convite dispensável, mostrado no primeiro login de quem está sem 2FA. */
export default function TwoFactorInvite({ userId }: { userId: string }) {
    const [isOpen, setIsOpen] = useState(() => shouldInvite(userId));
    const form = useTwoFactor(userId);

    // Referência estável: o Modal refaz o foco sempre que `onClose` muda.
    const close = useCallback(() => {
        dismissInvite(userId);
        setIsOpen(false);
    }, [userId]);

    // Ao ativar (aqui ou em Configurações), o convite deixa de fazer sentido.
    if (!isOpen || form.enabled !== false) return null;

    return (
        <Modal isOpen onClose={close} titleId={TITLE_ID}>
            <div className="flex flex-col gap-(--space-form-gap)">
                <ShieldCheck size={32} className="text-(--color-primary)" aria-hidden="true" />
                <h2 id={TITLE_ID} className="text-lg font-medium text-(--color-dark)">
                    Proteja sua conta
                </h2>
                <p className="text-sm text-(--color-muted)">
                    Ative a verificação em duas etapas: além da senha, o login pede um código enviado para o seu e-mail.
                    Você pode mudar isso depois em Configurações.
                </p>
                <TwoFactorForm form={form} mode="enable" onCancel={close} cancelLabel="Agora não" />
            </div>
        </Modal>
    );
}
