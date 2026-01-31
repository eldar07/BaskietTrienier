import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Target, Activity } from 'lucide-react';
import { 
  type MetricStatus,
  calculateProgress,
  type BenchmarkValue,
  getStatusColor 
} from '@/lib/benchmark-utils';

interface RadarMetricData {
  metric: string;
  fullName: string;
  currentValue: number;
  progress: number;
  benchmark: BenchmarkValue;
  status: MetricStatus;
  unit: string;
}

interface PlayerRadarChartProps {
  playerName: string;
  metrics: RadarMetricData[];
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function PlayerRadarChart({
  playerName,
  metrics,
  className = "",
  size = 'md'
}: PlayerRadarChartProps) {
  
  // Подготавливаем данные для радарной диаграммы
  const radarData = metrics.map(metric => ({
    metric: metric.metric,
    fullName: metric.fullName,
    current: metric.progress,
    benchmark: 100, // Эталон всегда 100%
    unit: metric.unit,
    value: metric.currentValue,
    status: metric.status
  }));

  const heightBySize = {
    sm: 250,
    md: 350,
    lg: 450
  };

  const height = heightBySize[size];

  // Средний прогресс
  const averageProgress = metrics.length > 0 
    ? metrics.reduce((sum, m) => sum + m.progress, 0) / metrics.length 
    : 0;

  // Получаем общий статус на основе среднего прогресса
  const getOverallStatus = (): MetricStatus => {
    if (averageProgress >= 90) return 'excellent';
    if (averageProgress >= 75) return 'good';
    if (averageProgress >= 50) return 'average';
    return 'poor';
  };

  const overallStatus = getOverallStatus();
  const overallColors = getStatusColor(overallStatus);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length > 0) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-gray-800 p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{data.fullName}</p>
          <p className="text-sm text-blue-600">
            Текущий: {data.value} {data.unit}
          </p>
          <p className="text-sm text-gray-600">
            Прогресс: {data.current.toFixed(1)}%
          </p>
          <p className={`text-sm ${getStatusColor(data.status).text}`}>
            Статус: {
              data.status === 'excellent' ? 'Отлично' :
              data.status === 'good' ? 'Хорошо' :
              data.status === 'average' ? 'Норма' : 'Ниже нормы'
            }
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            <span>Радар показателей - {playerName}</span>
          </div>
          <div className={`text-sm px-3 py-1 rounded-full ${overallColors.bg} ${overallColors.text}`}>
            {averageProgress.toFixed(0)}% от эталона
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {metrics.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
            <Activity className="w-12 h-12 mb-4 opacity-50" />
            <p className="text-center">
              Нет данных для отображения
              <br />
              <span className="text-sm">Добавьте метрики игрока для построения радара</span>
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Радарная диаграмма */}
            <div style={{ height: `${height}px` }} className="w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis 
                    dataKey="metric" 
                    tick={{ fontSize: 12, fill: '#6b7280' }}
                  />
                  <PolarRadiusAxis 
                    angle={90} 
                    domain={[0, 100]} 
                    tick={{ fontSize: 10, fill: '#9ca3af' }}
                    tickCount={5}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  
                  {/* Эталонная область (100%) */}
                  <Radar
                    name="Эталон"
                    dataKey="benchmark"
                    stroke="#ef4444"
                    fill="#ef4444"
                    fillOpacity={0.1}
                    strokeWidth={2}
                    strokeDasharray="5 5"
                  />
                  
                  {/* Текущие показатели */}
                  <Radar
                    name="Текущий уровень"
                    dataKey="current"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.3}
                    strokeWidth={3}
                    dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Статистика */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="font-bold text-green-600">
                  {metrics.filter(m => m.status === 'excellent').length}
                </div>
                <div className="text-green-700 text-xs">Отлично</div>
              </div>
              <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="font-bold text-blue-600">
                  {metrics.filter(m => m.status === 'good').length}
                </div>
                <div className="text-blue-700 text-xs">Хорошо</div>
              </div>
              <div className="text-center p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <div className="font-bold text-yellow-600">
                  {metrics.filter(m => m.status === 'average').length}
                </div>
                <div className="text-yellow-700 text-xs">Норма</div>
              </div>
              <div className="text-center p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <div className="font-bold text-red-600">
                  {metrics.filter(m => m.status === 'poor').length}
                </div>
                <div className="text-red-700 text-xs">Ниже нормы</div>
              </div>
            </div>

            {/* Детальная таблица */}
            <div className="space-y-2">
              <h4 className="font-medium text-sm text-muted-foreground">Детальные показатели:</h4>
              <div className="space-y-1">
                {metrics.map((metric) => {
                  const colors = getStatusColor(metric.status);
                  return (
                    <div 
                      key={metric.metric}
                      className="flex items-center justify-between p-2 rounded border"
                    >
                      <span className="text-sm font-medium">{metric.fullName}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm">
                          {metric.currentValue} {metric.unit}
                        </span>
                        <div className={`px-2 py-1 rounded text-xs ${colors.bg} ${colors.text}`}>
                          {metric.progress.toFixed(0)}%
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Компонент для сравнения нескольких игроков
interface TeamRadarComparisonProps {
  players: Array<{
    name: string;
    metrics: RadarMetricData[];
    color: string;
  }>;
  className?: string;
}

export function TeamRadarComparison({ players, className = "" }: TeamRadarComparisonProps) {
  // Получаем все уникальные метрики
  const allMetrics = Array.from(
    new Set(players.flatMap(player => player.metrics.map(m => m.metric)))
  );

  // Подготавливаем данные для сравнения
  const comparisonData = allMetrics.map(metricKey => {
    const dataPoint: any = { metric: metricKey };
    
    players.forEach(player => {
      const metric = player.metrics.find(m => m.metric === metricKey);
      dataPoint[player.name] = metric ? metric.progress : 0;
    });
    
    return dataPoint;
  });

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5" />
          Сравнение команды
        </CardTitle>
      </CardHeader>
      <CardContent>
        {players.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
            <Activity className="w-12 h-12 mb-4 opacity-50" />
            <p>Нет игроков для сравнения</p>
          </div>
        ) : (
          <div className="h-96 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={comparisonData} margin={{ top: 20, right: 30, bottom: 20, left: 30 }}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 12 }} />
                <PolarRadiusAxis 
                  angle={90} 
                  domain={[0, 100]} 
                  tick={{ fontSize: 10 }}
                  tickCount={5}
                />
                <Tooltip />
                <Legend />
                
                {players.map((player, index) => (
                  <Radar
                    key={player.name}
                    name={player.name}
                    dataKey={player.name}
                    stroke={player.color}
                    fill={player.color}
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                ))}
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}