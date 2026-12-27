import {
    Bus,
    Book,
    Briefcase,
    Car,
    Coffee,
    CreditCard,
    Dumbbell,
    DollarSign,
    Droplet,
    Film,
    Gamepad2,
    Gift,
    GraduationCap,
    Heart,
    HelpCircle,
    Home,
    Music,
    PawPrint,
    Phone,
    PiggyBank,
    Plane,
    Shirt,
    ShoppingCart,
    Tag,
    TrendingUp,
    Utensils,
    Wallet,
    Wifi,
    Zap,
    ArrowLeftRight,
    HeartPulse,
    Landmark,
    MoreHorizontal,
    Repeat,
    ShoppingBag,
    Ticket,
    type LucideIcon,
} from "lucide-react";

/**
 * Mapa de referências textuais de ícone (persistidas no backend como string,
 * conforme ADR-006) para os componentes correspondentes da lucide-react.
 *
 * Cada chave é o valor exato que deve ser salvo/lido no campo `icon` de uma
 * categoria. Ao adicionar um novo ícone, inclua-o também na lista
 * `CATEGORY_ICON_NAMES` em `src/components/ui/IconPicker.tsx`.
 */
export const CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
    "shopping-cart": ShoppingCart,
    home: Home,
    car: Car,
    utensils: Utensils,
    heart: Heart,
    briefcase: Briefcase,
    "graduation-cap": GraduationCap,
    plane: Plane,
    gift: Gift,
    zap: Zap,
    phone: Phone,
    wifi: Wifi,
    dumbbell: Dumbbell,
    book: Book,
    music: Music,
    gamepad: Gamepad2,
    "dollar-sign": DollarSign,
    wallet: Wallet,
    "credit-card": CreditCard,
    "trending-up": TrendingUp,
    "piggy-bank": PiggyBank,
    coffee: Coffee,
    bus: Bus,
    shirt: Shirt,
    "paw-print": PawPrint,
    film: Film,
    droplet: Droplet,
    tag: Tag,
    // Usados pelas categorias padrão do sistema.
    "more-horizontal": MoreHorizontal,
    "heart-pulse": HeartPulse,
    ticket: Ticket,
    "shopping-bag": ShoppingBag,
    repeat: Repeat,
    landmark: Landmark,
    "arrow-left-right": ArrowLeftRight,
};

/** Ícone genérico usado quando a referência salva não é reconhecida. */
export const FALLBACK_ICON: LucideIcon = HelpCircle;

/**
 * Nomes de ícone disponíveis para seleção em categorias de gastos.
 * Cada nome corresponde a uma chave de `CATEGORY_ICON_MAP` e é o valor
 * textual persistido no backend, conforme ADR-006.
 */
export const CATEGORY_ICON_NAMES = Object.keys(CATEGORY_ICON_MAP);

/**
 * Resolve o componente de ícone a partir do nome salvo na categoria.
 * Retorna um ícone genérico de fallback caso o nome não seja reconhecido.
 */
export function getCategoryIcon(name: string): LucideIcon {
    return CATEGORY_ICON_MAP[name] ?? FALLBACK_ICON;
}
