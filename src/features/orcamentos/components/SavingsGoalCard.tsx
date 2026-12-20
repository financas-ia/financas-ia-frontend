import { Calendar, Pencil, Trash2 } from "lucide-react";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import ProgressBar from "@/components/ui/ProgressBar";
import { formatCurrencyBRL, formatDateBR } from "@/features/transacoes/utils/format";
import type { SavingsGoal } from "@/features/orcamentos/types/savingsGoal";

interface SavingsGoalCardProps {
    goal: SavingsGoal;
    onEdit: (goal: SavingsGoal) => void;
    onDelete: (goal: SavingsGoal) => void;
}

export default function SavingsGoalCard({ goal, onEdit, onDelete }: SavingsGoalCardProps) {
    const isCompleted = goal.currentAmount >= goal.targetAmount;
    const percent = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;

    return (
        <Card className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-medium text-(--color-dark) truncate">{goal.name}</h3>
                <div className="flex items-center gap-1 shrink-0">
                    <button
                        type="button"
                        aria-label={`Editar meta ${goal.name}`}
                        onClick={() => onEdit(goal)}
                        className="flex items-center justify-center w-8 h-8 rounded-(--radius-md) hover:bg-(--color-background) focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
                    >
                        <Pencil className="w-4 h-4 text-(--color-dark)" aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        aria-label={`Excluir meta ${goal.name}`}
                        onClick={() => onDelete(goal)}
                        className="flex items-center justify-center w-8 h-8 rounded-(--radius-md) hover:bg-(--color-background) focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-primary)"
                    >
                        <Trash2 className="w-4 h-4 text-(--color-danger)" aria-hidden="true" />
                    </button>
                </div>
            </div>

            <div className="flex items-baseline gap-2">
                <span className="text-lg font-medium text-(--color-dark)">{formatCurrencyBRL(goal.currentAmount)}</span>
                <span className="text-sm text-(--color-muted)">/ {formatCurrencyBRL(goal.targetAmount)}</span>
            </div>

            <div className="flex flex-col gap-1">
                <ProgressBar
                    percent={percent}
                    variant={isCompleted ? "success" : "primary"}
                    aria-label={`Progresso da meta ${goal.name}`}
                    valueText={percent > 100 ? `${Math.round(percent)}%` : undefined}
                />
                <span className="text-xs text-(--color-muted)">{Math.min(Math.round(percent), 100)}%</span>
            </div>

            {isCompleted ? (
                <Badge variant="success" className="self-start">
                    Meta concluída
                </Badge>
            ) : (
                <span className="inline-flex items-center gap-1 text-xs text-(--color-muted)">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    {goal.dueDate ? formatDateBR(goal.dueDate) : "Sem prazo"}
                </span>
            )}
        </Card>
    );
}
