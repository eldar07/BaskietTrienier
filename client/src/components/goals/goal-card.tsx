import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { type PlayerGoals } from "@shared/schema";
import { 
  Target, 
  Calendar, 
  TrendingUp, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  Edit3,
  Trash2
} from "lucide-react";
import { format, isAfter, isBefore, differenceInDays } from "date-fns";
import { ru } from "date-fns/locale";

interface GoalCardProps {
  goal: PlayerGoals;
  playerName?: string;
  onEdit?: () => void;
  className?: string;
}

export default function GoalCard({ goal, playerName, onEdit, className = "" }: GoalCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Расчет прогресса
  const progress = goal.targetValue !== 0 
    ? Math.min((goal.currentValue / goal.targetValue) * 100, 100)
    : 0;
  
  // Статус цели
  const getGoalStatus = () => {
    const now = new Date();
    const deadline = new Date(goal.deadline);
    
    if (goal.status === 'completed') return 'completed';
    if (goal.status === 'cancelled') return 'cancelled';
    if (isAfter(now, deadline)) return 'overdue';
    if (progress >= 100) return 'achieved';
    
    const daysLeft = differenceInDays(deadline, now);
    if (daysLeft <= 7) return 'urgent';
    if (daysLeft <= 30) return 'warning';
    
    return 'active';
  };

  const status = getGoalStatus();
  
  // Цвета для статуса
  const getStatusColors = () => {
    switch (status) {
      case 'completed':
      case 'achieved':
        return {
          bg: 'bg-green-50 dark:bg-green-900/20',
          text: 'text-green-700 dark:text-green-400',
          border: 'border-green-200 dark:border-green-800',
          progress: 'bg-green-500'
        };
      case 'urgent':
      case 'overdue':
        return {
          bg: 'bg-red-50 dark:bg-red-900/20',
          text: 'text-red-700 dark:text-red-400',
          border: 'border-red-200 dark:border-red-800',
          progress: 'bg-red-500'
        };
      case 'warning':
        return {
          bg: 'bg-yellow-50 dark:bg-yellow-900/20',
          text: 'text-yellow-700 dark:text-yellow-400',
          border: 'border-yellow-200 dark:border-yellow-800',
          progress: 'bg-yellow-500'
        };
      case 'cancelled':
        return {
          bg: 'bg-gray-50 dark:bg-gray-900/20',
          text: 'text-gray-700 dark:text-gray-400',
          border: 'border-gray-200 dark:border-gray-800',
          progress: 'bg-gray-500'
        };
      default:
        return {
          bg: 'bg-blue-50 dark:bg-blue-900/20',
          text: 'text-blue-700 dark:text-blue-400',
          border: 'border-blue-200 dark:border-blue-800',
          progress: 'bg-blue-500'
        };
    }
  };

  // Текст для статуса
  const getStatusText = () => {
    switch (status) {
      case 'completed': return 'Выполнено';
      case 'achieved': return 'Достигнуто';
      case 'overdue': return 'Просрочено';
      case 'urgent': return 'Срочно';
      case 'warning': return 'Скоро дедлайн';
      case 'cancelled': return 'Отменено';
      default: return 'Активная';
    }
  };

  // Иконка для статуса
  const getStatusIcon = () => {
    switch (status) {
      case 'completed':
      case 'achieved':
        return <CheckCircle className="w-4 h-4" />;
      case 'overdue':
        return <AlertCircle className="w-4 h-4" />;
      case 'urgent':
      case 'warning':
        return <Clock className="w-4 h-4" />;
      default:
        return <Target className="w-4 h-4" />;
    }
  };

  const colors = getStatusColors();

  // Мутация для обновления статуса цели
  const updateGoalMutation = useMutation({
    mutationFn: async (newStatus: 'active' | 'completed' | 'cancelled') => {
      return await apiRequest("PATCH", `/api/players/${goal.playerId}/goals/${goal.id}`, {
        status: newStatus
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/players", goal.playerId, "goals"] });
      toast({
        title: "Цель обновлена",
        description: "Статус цели успешно изменен",
      });
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось обновить цель",
        variant: "destructive",
      });
    },
  });

  // Мутация для удаления цели
  const deleteGoalMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", `/api/players/${goal.playerId}/goals/${goal.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/players", goal.playerId, "goals"] });
      toast({
        title: "Цель удалена",
        description: "Цель успешно удалена",
      });
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось удалить цель",
        variant: "destructive",
      });
    },
  });

  const handleStatusChange = (newStatus: 'completed' | 'cancelled') => {
    updateGoalMutation.mutate(newStatus);
  };

  const handleDelete = () => {
    if (confirm('Вы уверены, что хотите удалить эту цель?')) {
      deleteGoalMutation.mutate();
    }
  };

  // Дни до дедлайна
  const daysLeft = differenceInDays(new Date(goal.deadline), new Date());

  return (
    <Card 
      className={`hover:shadow-md transition-shadow ${className}`}
      data-testid={`goal-card-${goal.id}`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              {getStatusIcon()}
              <h3 className="font-semibold text-foreground" data-testid="goal-title">
                {goal.title}
              </h3>
            </div>
            {playerName && (
              <p className="text-sm text-muted-foreground mb-2">
                Игрок: {playerName}
              </p>
            )}
            {goal.description && (
              <p className="text-sm text-muted-foreground">
                {goal.description}
              </p>
            )}
          </div>
          
          <Badge 
            className={`${colors.bg} ${colors.text} ${colors.border}`}
            data-testid="goal-status"
          >
            {getStatusText()}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Прогресс */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Прогресс:</span>
            <span className="font-medium">
              {goal.currentValue} / {goal.targetValue} {goal.unit}
            </span>
          </div>
          <Progress 
            value={progress} 
            className={`h-2`}
            style={{
              '--progress-background': colors.progress
            } as React.CSSProperties}
            data-testid="goal-progress"
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{Math.round(progress)}% выполнено</span>
            <span>
              {daysLeft > 0 ? `${daysLeft} дн. осталось` : 
               daysLeft === 0 ? 'Сегодня дедлайн' : 
               `Просрочено на ${Math.abs(daysLeft)} дн.`}
            </span>
          </div>
        </div>

        {/* Детали */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">Тип:</span>
            <p className="font-medium">{goal.metricType}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Дедлайн:</span>
            <p className="font-medium flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {format(new Date(goal.deadline), 'dd MMM yyyy', { locale: ru })}
            </p>
          </div>
        </div>

        {/* Действия */}
        <div className="flex gap-2 pt-2">
          {goal.status === 'active' && progress >= 100 && (
            <Button
              size="sm"
              onClick={() => handleStatusChange('completed')}
              disabled={updateGoalMutation.isPending}
              className="flex-1"
              data-testid="button-complete-goal"
            >
              <CheckCircle className="w-4 h-4 mr-1" />
              Отметить выполненной
            </Button>
          )}
          
          {goal.status === 'active' && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleStatusChange('cancelled')}
              disabled={updateGoalMutation.isPending}
              data-testid="button-cancel-goal"
            >
              Отменить
            </Button>
          )}
          
          {onEdit && (
            <Button
              size="sm"
              variant="outline"
              onClick={onEdit}
              data-testid="button-edit-goal"
            >
              <Edit3 className="w-4 h-4" />
            </Button>
          )}
          
          <Button
            size="sm"
            variant="outline"
            onClick={handleDelete}
            disabled={deleteGoalMutation.isPending}
            data-testid="button-delete-goal"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}