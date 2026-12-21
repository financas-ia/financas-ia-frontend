// Mock temporário em memória: a feature de Limites por categoria (Orçamentos)
// ainda não tem endpoint próprio no backend — mantemos esta lista estática
// só para os cards/formulário de limite continuarem funcionando como hoje.
// Quando o backend expuser limites de categoria, troque por uma chamada real
// e aposente este arquivo.

export interface MockCategory {
    id: string;
    label: string;
    /** Nome de ícone reconhecido por `getCategoryIcon` (`src/lib/icons.ts`). */
    icon: string;
}

export const CATEGORIES: MockCategory[] = [
    { id: "alimentacao", label: "Alimentação", icon: "utensils" },
    { id: "transporte", label: "Transporte", icon: "car" },
    { id: "moradia", label: "Moradia", icon: "home" },
    { id: "saude", label: "Saúde", icon: "heart" },
    { id: "educacao", label: "Educação", icon: "graduation-cap" },
    { id: "lazer", label: "Lazer", icon: "gamepad" },
    { id: "compras", label: "Compras", icon: "shopping-cart" },
    { id: "contas", label: "Contas e serviços", icon: "zap" },
    { id: "salario", label: "Salário", icon: "wallet" },
    { id: "freelance", label: "Freelance", icon: "briefcase" },
    { id: "investimentos", label: "Investimentos", icon: "trending-up" },
    { id: "outros", label: "Outros", icon: "tag" },
];
