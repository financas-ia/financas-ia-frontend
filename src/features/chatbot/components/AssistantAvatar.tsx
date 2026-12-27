import { Sparkles } from "lucide-react";

export default function AssistantAvatar({ size = "sm" }: { size?: "sm" | "lg" }) {
    const box = size === "lg" ? "w-14 h-14" : "w-8 h-8";
    const icon = size === "lg" ? "w-7 h-7" : "w-4 h-4";
    return (
        <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-(--radius-full) bg-(--color-primary)/15 ${box}`}>
            <Sparkles className={`text-(--color-primary) ${icon}`} />
        </span>
    );
}
