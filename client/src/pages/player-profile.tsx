import { useParams } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { 
  User, 
  Calendar, 
  Target, 
  TrendingUp, 
  Activity,
  MapPin,
  Phone,
  Mail,
  Ruler,
  Weight,
  Zap,
  Timer,
  Trophy,
  Plus
} from "lucide-react";
import { useState } from "react";
import ProgressCharts from "@/components/charts/progress-charts";

interface MetricValue {
  current: number;
  benchmark: number;
  unit: string;
  status: 'good' | 'average' | 'poor';
}

interface PlayerMetrics {
  height: MetricValue;
  weight: MetricValue;
  bmi: MetricValue;
  speed: MetricValue;
  strength: MetricValue;
  shooting: MetricValue;
  jump: MetricValue;
}

export default function PlayerProfile() {
  const params = useParams();
  const playerId = params.id;
  const [activeTab, setActiveTab] = useState("overview");

  // Загрузка данных игрока
  const { data: player, isLoading: playerLoading } = useQuery({
    queryKey: ["/api/players", playerId],
    enabled: !!playerId,
  });

  // Загрузка метрик игрока
  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ["/api/players", playerId, "metrics"],
    enabled: !!playerId,
  });

  // Загрузка целей игрока
  const { data: goals, isLoading: goalsLoading } = useQuery({
    queryKey: ["/api/players", playerId, "goals"],
    enabled: !!playerId,
  });

  // Мок данные метрик (в будущем заменить на реальные данные)
  const mockMetrics: PlayerMetrics = {
    height: { current: 185, benchmark: 180, unit: "см", status: "good" },
    weight: { current: 75, benchmark: 78, unit: "кг", status: "good" },
    bmi: { current: 21.9, benchmark: 22.5, unit: "", status: "good" },
    speed: { current: 4.2, benchmark: 4.5, unit: "сек", status: "average" },
    strength: { current: 85, benchmark: 90, unit: "кг", status: "average" },
    shooting: { current: 78, benchmark: 80, unit: "%", status: "average" },
    jump: { current: 65, benchmark: 70, unit: "см", status: "poor" }
  };

  // Мок данные целей
  const mockGoals = [
    { 
      id: "1", 
      title: "Улучшить прыжок", 
      target: 70, 
      current: 65, 
      unit: "см", 
      deadline: "2025-03-01",
      status: "active"
    },
    { 
      id: "2", 
      title: "Точность броска", 
      target: 85, 
      current: 78, 
      unit: "%", 
      deadline: "2025-04-15",
      status: "active"
    },
    { 
      id: "3", 
      title: "Увеличить силу", 
      target: 95, 
      current: 85, 
      unit: "кг", 
      deadline: "2025-05-01",
      status: "active"
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'text-green-600 bg-green-50 dark:bg-green-900/20';
      case 'average': return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20';
      case 'poor': return 'text-red-600 bg-red-50 dark:bg-red-900/20';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-900/20';
    }
  };

  if (playerLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!player) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">Игрок не найден</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6" data-testid="player-profile-page">
      {/* Заголовок с основной информацией */}
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold">
              {player.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'ИГ'}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white" data-testid="player-name">
                {player.name}
              </h1>
              <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                <span data-testid="player-position">{player.position || 'Универсал'}</span>
                <span>•</span>
                <span data-testid="player-age">{player.age || 16} лет</span>
                <span>•</span>
                <span data-testid="player-group">{player.groupId || 'Основная группа'}</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" data-testid="button-edit-player">
              <User className="w-4 h-4 mr-2" />
              Редактировать
            </Button>
            <Button size="sm" data-testid="button-add-metrics">
              <Plus className="w-4 h-4 mr-2" />
              Добавить метрики
            </Button>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" data-testid="tab-overview">Обзор</TabsTrigger>
          <TabsTrigger value="metrics" data-testid="tab-metrics">Метрики</TabsTrigger>
          <TabsTrigger value="goals" data-testid="tab-goals">Цели</TabsTrigger>
          <TabsTrigger value="progress" data-testid="tab-progress">Прогресс</TabsTrigger>
        </TabsList>

        {/* Вкладка "Обзор" */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Основная информация */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-5 h-5" />
                    Личная информация
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium">Дата рождения</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400" data-testid="player-birthdate">
                          {player.birthDate || '15.03.2008'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium">Телефон</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400" data-testid="player-phone">
                          {player.phone || '+7 (999) 123-45-67'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium">Email</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400" data-testid="player-email">
                          {player.email || 'player@example.com'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium">Адрес</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400" data-testid="player-address">
                          {player.address || 'г. Москва, ул. Спортивная, 10'}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Краткий обзор метрик */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5" />
                    Ключевые показатели
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <Ruler className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                      <p className="text-xl font-bold text-blue-600" data-testid="overview-height">
                        {mockMetrics.height.current}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">Рост (см)</p>
                    </div>
                    <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <Weight className="w-6 h-6 text-green-600 mx-auto mb-2" />
                      <p className="text-xl font-bold text-green-600" data-testid="overview-weight">
                        {mockMetrics.weight.current}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">Вес (кг)</p>
                    </div>
                    <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <Zap className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                      <p className="text-xl font-bold text-purple-600" data-testid="overview-speed">
                        {mockMetrics.speed.current}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">Скорость (сек)</p>
                    </div>
                    <div className="text-center p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                      <Target className="w-6 h-6 text-orange-600 mx-auto mb-2" />
                      <p className="text-xl font-bold text-orange-600" data-testid="overview-shooting">
                        {mockMetrics.shooting.current}%
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">Точность</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Боковая панель */}
            <div className="space-y-6">
              {/* Активные цели */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5" />
                    Активные цели
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {mockGoals.slice(0, 3).map((goal) => (
                    <div key={goal.id} className="space-y-2" data-testid={`goal-overview-${goal.id}`}>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">{goal.title}</span>
                        <span className="text-xs text-gray-500">
                          {Math.round((goal.current / goal.target) * 100)}%
                        </span>
                      </div>
                      <Progress value={(goal.current / goal.target) * 100} className="h-2" />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>{goal.current} {goal.unit}</span>
                        <span>Цель: {goal.target} {goal.unit}</span>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Последняя активность */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Timer className="w-5 h-5" />
                    Последняя активность
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="text-sm">
                    <p className="font-medium">Тренировка</p>
                    <p className="text-gray-600 dark:text-gray-400">Вчера, 18:00</p>
                  </div>
                  <div className="text-sm">
                    <p className="font-medium">Замер метрик</p>
                    <p className="text-gray-600 dark:text-gray-400">3 дня назад</p>
                  </div>
                  <div className="text-sm">
                    <p className="font-medium">Новая цель</p>
                    <p className="text-gray-600 dark:text-gray-400">Неделя назад</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Вкладка "Метрики" */}
        <TabsContent value="metrics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Object.entries(mockMetrics).map(([key, metric]) => (
              <Card key={key}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center justify-between">
                    <span className="capitalize">
                      {key === 'height' && 'Рост'}
                      {key === 'weight' && 'Вес'}
                      {key === 'bmi' && 'ИМТ'}
                      {key === 'speed' && 'Скорость'}
                      {key === 'strength' && 'Сила'}
                      {key === 'shooting' && 'Точность броска'}
                      {key === 'jump' && 'Прыжок'}
                    </span>
                    <Badge 
                      variant="secondary" 
                      className={getStatusColor(metric.status)}
                      data-testid={`metric-status-${key}`}
                    >
                      {metric.status === 'good' && 'Отлично'}
                      {metric.status === 'average' && 'Норма'}
                      {metric.status === 'poor' && 'Ниже нормы'}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between">
                      <span className="text-2xl font-bold" data-testid={`metric-current-${key}`}>
                        {metric.current}
                      </span>
                      <span className="text-sm text-gray-500">{metric.unit}</span>
                    </div>
                    <div className="text-xs text-gray-500">
                      Эталон: {metric.benchmark} {metric.unit}
                    </div>
                    <Progress 
                      value={Math.min((metric.current / metric.benchmark) * 100, 100)} 
                      className="h-2"
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Вкладка "Цели" */}
        <TabsContent value="goals" className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Личные цели</h3>
            <Button size="sm" data-testid="button-add-goal">
              <Plus className="w-4 h-4 mr-2" />
              Добавить цель
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {mockGoals.map((goal) => (
              <Card key={goal.id}>
                <CardHeader>
                  <CardTitle className="text-base flex items-center justify-between">
                    {goal.title}
                    <Badge variant="outline" data-testid={`goal-status-${goal.id}`}>
                      {goal.status === 'active' ? 'Активная' : 'Завершена'}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Прогресс</span>
                      <span data-testid={`goal-progress-${goal.id}`}>
                        {Math.round((goal.current / goal.target) * 100)}%
                      </span>
                    </div>
                    <Progress value={(goal.current / goal.target) * 100} className="h-2" />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>{goal.current} {goal.unit}</span>
                      <span>Цель: {goal.target} {goal.unit}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span>Дедлайн:</span>
                    <span className="font-medium" data-testid={`goal-deadline-${goal.id}`}>
                      {new Date(goal.deadline).toLocaleDateString('ru-RU')}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Вкладка "Прогресс" */}
        <TabsContent value="progress" className="space-y-6">
          <ProgressCharts 
            metrics={metrics || []} 
            playerId={playerId || ''} 
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}