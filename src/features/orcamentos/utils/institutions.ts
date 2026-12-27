export interface Institution {
    id: number;
    name: string;
    imageUrl: string | null;
    /** Conta de empresa, para diferenciar da de pessoa física com o mesmo nome. */
    isBusiness: boolean;
}

interface ConnectorDTO {
    id?: unknown;
    name?: unknown;
    imageUrl?: unknown;
    type?: unknown;
}

export function toInstitutions(results: ConnectorDTO[]): Institution[] {
    return results
        .filter((item): item is ConnectorDTO & { id: number; name: string } =>
            typeof item.id === "number" && typeof item.name === "string")
        .map((item) => ({
            id: item.id,
            name: item.name,
            imageUrl: typeof item.imageUrl === "string" ? item.imageUrl : null,
            isBusiness: item.type === "BUSINESS_BANK",
        }))
        .sort((a, b) => Number(a.isBusiness) - Number(b.isBusiness) || a.name.localeCompare(b.name, "pt-BR"));
}

const normalize = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Busca pelo nome, sem diferenciar acentos nem maiúsculas. */
export function searchInstitutions(institutions: Institution[], query: string): Institution[] {
    const term = normalize(query.trim());
    return term ? institutions.filter((item) => normalize(item.name).includes(term)) : institutions;
}
