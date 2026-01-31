import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { type PlayerGoals } from "@shared/schema";
import GoalCard from "./goal-card";
import AddGoalModal from "../modals/add-goal-modal";
import { 
  Target, 
  Plus, 
  Search, 
  Filter, 
  TrendingUp,
  CheckCircle,
  Clock,
  AlertTriangle
} from "lucide-react";

interface GoalsPanelProps {
  playerId: string;
  playerName?: string;
  className?: string;
}

type GoalStatus = 'all' | 'active' | 'completed' | 'overdue' | 'cancelled';
type SortBy = 'deadline' | 'progress' | 'created' | 'priority';

export default function GoalsPanel({ playerId, playerName, className = "" }: GoalsPanelProps) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<GoalStatus>('all');
  const [sortBy, setSortBy] = useState<SortBy>('deadline');

  // Загрузка целей
  const { data: goals = [], isLoading } = useQuery<PlayerGoals[]>({
    queryKey: ["/api/players", playerId, "goals"],
  });

  // Фильтрация и сортировка целей
  const getFilteredAndSortedGoals = () => {
    let filtered = goals.filter(goal => {
      // Поиск по названию и описанию
      const matchesSearch = goal.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (goal.description?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
      
      if (!matchesSearch) return false;

      // Фильтр по статусу
      if (statusFilter === 'all') return true;
      
      const now = new Date();
      const deadline = new Date(goal.deadline);
      const progress = goal.targetValue !== 0 ? (goal.currentValue / goal.targetValue) * 100 : 0;
      
      switch (statusFilter) {
        case 'active':
          return goal.status === 'active' && deadline >= now;
        case 'completed':
          return goal.status === 'completed' || progress >= 100;
        case 'overdue':
          return goal.status === 'active' && deadline < now;
        case 'cancelled':
          return goal.status === 'cancelled';
        default:
          return true;
      }
    });

    // Сортировка
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'deadline':
          return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
        case 'progress':
          const progressA = a.targetValue !== 0 ? (a.currentValue / a.targetValue) * 100 : 0;
          const progressB = b.targetValue !== 0 ? (b.currentValue / b.targetValue) * 100 : 0;
          return progressB - progressA;
        case 'created':
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        case 'priority':
          // Приоритет: просроченные -> срочные -> активные -> завершенные
          const getPriority = (goal: PlayerGoals) => {
            const now = new Date();
            const deadline = new Date(goal.deadline);
            const progress = goal.targetValue !== 0 ? (goal.currentValue / goal.targetValue) * 100 : 0;
            
            if (goal.status === 'active' && deadline < now) return 1; // Просроченные
            if (goal.status === 'active' && deadline.getTime() - now.getTime() <= 7 * 24 * 60 * 60 * 1000) return 2; // Срочные
            if (goal.status === 'active') return 3; // Активные
            if (goal.status === 'completed' || progress >= 100) return 4; // Завершенные
            return 5; // Остальные
          };
          return getPriority(a) - getPriority(b);
        default:
          return 0;
      }
    });

    return filtered;
  };

  const filteredGoals = getFilteredAndSortedGoals();

  // Статистика
  const getGoalStats = () => {
    const now = new Date();
    const active = goals.filter(g => g.status === 'active' && new Date(g.deadline) >= now).length;
    const completed = goals.filter(g => g.status === 'completed' || 
      (g.targetValue !== 0 && (g.currentValue / g.targetValue) * 100 >= 100)).length;
    const overdue = goals.filter(g => g.status === 'active' && new Date(g.deadline) < now).length;
    const total = goals.length;

    return { active, completed, overdue, total };
  };

  const stats = getGoalStats();

  if (isLoading) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Заголовок и статистика */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              <span>Цели {playerName && `- ${playerName}`}</span>
            </div>
            <Button 
              onClick={() => setIsAddModalOpen(true)}
              data-testid="button-add-goal"
            >
              <Plus className="w-4 h-4 mr-2" />
              Добавить цель
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Статистика */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="font-bold text-blue-600 flex items-center justify-center gap-1">
                <Clock className="w-4 h-4" />
                {stats.active}
              </div>
              <div className="text-blue-700 text-xs">Активные</div>
            </div>
            <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="font-bold text-green-600 flex items-center justify-center gap-1">
                <CheckCircle className="w-4 h-4" />
                {stats.completed}
              </div>
              <div className="text-green-700 text-xs">Выполнено</div>
            </div>
            <div className="text-center p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <div className="font-bold text-red-600 flex items-center justify-center gap-1">
                <AlertTriangle className="w-4 h-4" />
                {stats.overdue}
              </div>
              <div className="text-red-700 text-xs">Просрочено</div>
            </div>
            <div className="text-center p-3 bg-gray-50 dark:bg-gray-900/20 rounded-lg">
              <div className="font-bold text-gray-600 flex items-center justify-center gap-1">
                <TrendingUp className="w-4 h-4" />
                {stats.total}
              </div>
              <div className="text-gray-700 text-xs">Всего</div>
            </div>
          </div>

          {/* Фильтры и поиск */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Поиск по названию или описанию..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                  data-testid="input-search-goals"
                />
              </div>
            </div>
            
            <Select value={statusFilter} onValueChange={(value: GoalStatus) => setStatusFilter(value)}>
              <SelectTrigger className="w-full md:w-48" data-testid="select-status-filter">
                <SelectValue placeholder="Статус" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все цели</SelectItem>
                <SelectItem value="active">Активные</SelectItem>
                <SelectItem value="completed">Выполненные</SelectItem>
                <SelectItem value="overdue">Просроченные</SelectItem>
                <SelectItem value="cancelled">Отмененные</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={(value: SortBy) => setSortBy(value)}>
              <SelectTrigger className="w-full md:w-48" data-testid="select-sort-by">
                <SelectValue placeholder="Сортировка" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="priority">По приоритету</SelectItem>
                <SelectItem value="deadline">По дедлайну</SelectItem>
                <SelectItem value="progress">По прогрессу</SelectItem>
                <SelectItem value="created">По дате создания</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Список целей */}
      {filteredGoals.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center h-64 text-muted-foreground">
            <Target className="w-12 h-12 mb-4 opacity-50" />
            <div className="text-center">
              {goals.length === 0 ? (
                <>
                  <p className="mb-2">Пока нет поставленных целей</p>
                  <p className="text-sm">Добавьте первую цель для отслеживания прогресса</p>
                </>
              ) : (
                <>
                  <p className="mb-2">Цели не найдены</p>
                  <p className="text-sm">Попробуйте изменить параметры поиска или фильтры</p>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredGoals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              playerName={playerName}
            />
          ))}
        </div>
      )}

      {/* Модальное окно добавления цели */}
      <AddGoalModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        playerId={playerId}
        playerName={playerName}
      />
    </div>
  );
}