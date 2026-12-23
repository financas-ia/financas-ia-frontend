import { useLocation } from "react-router-dom";
import { Sparkles, TrendingUp, ShieldCheck, type LucideIcon } from "lucide-react";

import loginImage from "/loginImage.svg";
import cadastroImage from "/cadastroImage.svg";
import forgotImage from "/forgotImage.svg";

interface HeroConfig {
    image: string;
    message: string;
    description: string;
    cardIcon: LucideIcon;
    cardLine1: string;
    cardLine2: string;
}

const HERO_CONFIG: Record<string, HeroConfig> = {
    "/login": {
        image: loginImage,
        message: "Suas finanças, previstas com clareza.",
        description: "Acompanhe gastos, orçamentos e metas em um só lugar.",
        cardIcon: TrendingUp,
        cardLine1: "Gastos sob controle",
        cardLine2: "Insights semanais automáticos",
    },
    "/cadastro": {
        image: cadastroImage,
        message: "Comece a organizar seu dinheiro hoje.",
        description: "Crie sua conta gratuita e receba insights personalizados.",
        cardIcon: Sparkles,
        cardLine1: "Conta 100% gratuita",
        cardLine2: "Pronta em poucos minutos",
    },
    "/recuperar-senha": {
        image: forgotImage,
        message: "Acesso de volta em poucos passos.",
        description: "Enviamos um código seguro para o seu e-mail.",
        cardIcon: ShieldCheck,
        cardLine1: "Recuperação segura",
        cardLine2: "Código enviado por e-mail",
    },
};

export default function AuthHero() {
    const { pathname } = useLocation();
    const config = HERO_CONFIG[pathname] ?? HERO_CONFIG["/login"];
    const CardIcon = config.cardIcon;

    return (
        <aside className="relative hidden lg:flex lg:sticky lg:top-3 lg:h-[calc(100dvh-24px)] overflow-hidden rounded-(--radius-xl) bg-(image:--gradient-auth-hero) text-(--color-on-dark-surface) ring-1 ring-inset ring-(--color-on-dark-surface)/10">
            <div
                aria-hidden
                className="absolute inset-0 opacity-[0.07] bg-[linear-gradient(to_right,var(--color-on-dark-surface)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-on-dark-surface)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_45%,black,transparent)]"
            />
            <div
                aria-hidden
                className="absolute left-1/2 top-[44%] size-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-(--color-primary-glow)/40 blur-[96px] animate-[glow-pulse_8s_ease-in-out_infinite]"
            />

            <div className="relative z-10 flex w-full flex-col justify-between p-10 xl:p-14">
                <span
                    aria-hidden
                    className="inline-flex w-fit items-center gap-2 rounded-(--radius-full) border border-(--color-on-dark-surface)/10 bg-(--color-on-dark-surface)/5 px-3 py-1 text-xs font-medium backdrop-blur-md"
                >
                    <Sparkles size={14} className="text-(--color-primary-glow)" />
                    Finanças com inteligência
                </span>

                <div aria-hidden className="relative flex flex-1 items-center justify-center">
                    <div className="animate-[float_6s_ease-in-out_infinite]">
                        <img
                            key={pathname}
                            src={config.image}
                            alt=""
                            className="max-h-[46vh] w-[min(78%,440px)] object-contain drop-shadow-[0_24px_48px_rgba(0,0,0,0.45)] animate-[hero-swap_600ms_var(--ease-out-expo)_both]"
                        />
                    </div>

                    <div
                        key={pathname}
                        aria-hidden
                        className="absolute bottom-[24%] left-10 xl:left-14 flex items-center gap-3 rounded-(--radius-lg) border border-(--color-on-dark-surface)/10 bg-(--color-on-dark-surface)/[0.06] px-4 py-3 backdrop-blur-xl shadow-(--shadow-glass) animate-[float_7s_ease-in-out_infinite] [animation-delay:-2s]"
                    >
                        <span className="flex size-9 items-center justify-center rounded-(--radius-md) bg-(--color-success)/15 text-(--color-success) animate-[fade-in_400ms]">
                            <CardIcon size={18} />
                        </span>
                        <span className="flex flex-col animate-[fade-in_400ms]">
                            <span className="text-sm font-semibold">{config.cardLine1}</span>
                            <span className="text-xs text-(--color-on-dark-surface)/60">{config.cardLine2}</span>
                        </span>
                    </div>
                </div>

                <div>
                    <p className="text-2xl xl:text-3xl font-semibold tracking-tight max-w-[22ch]">{config.message}</p>
                    <p className="mt-3 text-sm text-(--color-on-dark-surface)/70 max-w-[40ch]">{config.description}</p>
                </div>
            </div>
        </aside>
    );
}
