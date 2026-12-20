/**
 * Conta conectada via Pluggy, conforme `AccountResponseDTO` do backend.
 *
 * Gap de contrato conhecido: a API não expõe o nome do banco/instituição
 * (ex. "Inter", "Bradesco") — esse dado existe apenas na entidade `Item` do
 * backend, que não é retornada neste DTO. Até que o contrato seja ampliado,
 * usamos `name`/`type`/`subtype` como substituto na interface.
 */
export interface AccountResponseDTO {
    id: string;
    pluggyAcountId: string;
    type: string;
    subtype: string;
    number: string;
    balance: number;
    currencyCode: string;
    name: string;
}

/** Página no formato padrão do Spring Data (`Page<T>`). */
export interface Page<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
}
