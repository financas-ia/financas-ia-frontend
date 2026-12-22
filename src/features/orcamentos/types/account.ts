/** Conta conectada via Pluggy, conforme `AccountResponseDTO` do backend (ver issue #116). */
export interface AccountResponseDTO {
    id: string;
    pluggyAcountId: string;
    type: string;
    subtype: string;
    number: string;
    balance: number;
    currencyCode: string;
    name: string;
    institutionName: string;
    institutionImageUrl: string | null;
}

/** Página no formato padrão do Spring Data (`Page<T>`). */
export interface Page<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
}
