import { CATEGORY_ICON_MAP, getCategoryIcon } from "@/lib/icons";
import type { LucideIcon } from "lucide-react";

/**
 * O backend hoje expõe `category` como texto livre (não há endpoint de
 * categorias cadastradas). Para reaproveitar o mesmo conjunto de ícones já
 * usado em Lançamentos (`src/lib/icons.ts`), mapeamos algumas palavras-chave
 * comuns em português para o nome de ícone equivalente. Categorias não
 * reconhecidas caem no ícone genérico (`tag`).
 */
const KEYWORD_TO_ICON: Record<string, string> = {
    alimenta: "utensils",
    mercado: "utensils",
    restaurante: "utensils",
    transporte: "car",
    uber: "car",
    combustivel: "car",
    moradia: "home",
    aluguel: "home",
    casa: "home",
    saude: "heart",
    farmacia: "heart",
    educa: "graduation-cap",
    curso: "graduation-cap",
    lazer: "gamepad",
    cinema: "gamepad",
    compra: "shopping-cart",
    conta: "zap",
    energia: "zap",
    agua: "droplet",
    salario: "wallet",
    freelance: "briefcase",
    investimento: "trending-up",
};

function normalize(text: string): string {
    return text
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase();
}

export function resolveCategoryIcon(category: string): LucideIcon {
    const normalized = normalize(category);

    const matchedKeyword = Object.keys(KEYWORD_TO_ICON).find((keyword) => normalized.includes(keyword));
    if (matchedKeyword) {
        return getCategoryIcon(KEYWORD_TO_ICON[matchedKeyword]);
    }

    const directMatch = Object.keys(CATEGORY_ICON_MAP).find((iconName) => normalized.includes(iconName));
    if (directMatch) {
        return getCategoryIcon(directMatch);
    }

    return getCategoryIcon("tag");
}
