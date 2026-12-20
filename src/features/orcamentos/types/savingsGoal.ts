export interface SavingsGoal {
    id: string;
    name: string;
    targetAmount: number;
    currentAmount: number;
    /** Prazo opcional no formato `yyyy-MM-dd`. */
    dueDate?: string;
}

export type SavingsGoalPayload = Omit<SavingsGoal, "id">;
