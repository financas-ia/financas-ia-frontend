export interface CategoryLimit {
    id: string;
    categoryId: string;
    limitAmount: number;
    currentSpent: number;
}

export type CategoryLimitPayload = Omit<CategoryLimit, "id">;
