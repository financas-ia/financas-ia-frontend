import { useState } from "react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import LoadError from "@/features/investimentos/components/LoadError";
import ProfileForm from "@/features/investimentos/components/ProfileForm";
import { useRemote } from "@/features/investimentos/hooks/useRemote";
import { profileService, type InvestorProfile } from "@/features/investimentos/services/profile.service";
import { PROFILE_LABEL, toDraft } from "@/features/investimentos/utils/profile";
import { formatDateBR } from "@/features/transacoes/utils/format";

/** Embrulha a resposta para separar "carregando" de "não respondido". */
const fetchProfile = async () => ({ profile: await profileService.get() });

const PURPOSE = "O perfil serve para adaptar a linguagem das explicações ao seu nível. Ele não diz o que comprar ou vender.";

export default function PerfilInvestidorPage() {
    const remote = useRemote(fetchProfile);
    const [saved, setSaved] = useState<InvestorProfile | null>(null);
    const [isAnswering, setIsAnswering] = useState(false);

    if (!saved && remote.failed) {
        return <LoadError message="Não foi possível carregar o seu perfil." onRetry={remote.retry} />;
    }
    if (!saved && !remote.data) {
        return (
            <Card>
                <p role="status" className="text-sm text-(--color-muted)">
                    Carregando seu perfil...
                </p>
            </Card>
        );
    }

    const profile = saved ?? remote.data?.profile ?? null;

    if (isAnswering) {
        return (
            <ProfileForm
                initial={profile ? toDraft(profile.answers) : {}}
                onSaved={(result) => {
                    setSaved(result);
                    setIsAnswering(false);
                }}
                onCancel={() => setIsAnswering(false)}
            />
        );
    }

    if (!profile) {
        return (
            <Card className="flex flex-col items-start gap-3">
                <h2 className="text-lg font-medium text-(--color-dark)">Conte sua experiência</h2>
                <p className="text-sm text-(--color-muted)">
                    São seis perguntas rápidas. {PURPOSE} Sem responder, as demais abas funcionam normalmente.
                </p>
                <Button type="button" onClick={() => setIsAnswering(true)}>
                    Responder
                </Button>
            </Card>
        );
    }

    return (
        <Card className="flex flex-col items-start gap-3">
            <div role="status" className="flex flex-col gap-1">
                <h2 className="text-sm text-(--color-muted)">Seu perfil</h2>
                <p className="text-3xl font-medium text-(--color-dark)">{PROFILE_LABEL[profile.profile]}</p>
                <p className={`text-sm ${profile.expired ? "text-(--color-warning-text)" : "text-(--color-muted)"}`}>
                    {profile.expired
                        ? `Venceu em ${formatDateBR(profile.validUntil)}. Refaça o questionário para atualizar.`
                        : `Válido até ${formatDateBR(profile.validUntil)}.`}
                </p>
            </div>
            <p className="text-sm text-(--color-muted)">{PURPOSE}</p>
            <Button type="button" variant={profile.expired ? "primary" : "secondary"} onClick={() => setIsAnswering(true)}>
                Refazer questionário
            </Button>
        </Card>
    );
}
