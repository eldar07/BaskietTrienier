import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown, Target, AlertTriangle } from "lucide-react";
import { 
  type MetricStatus, 
  getStatusColor, 
  getStatusText,
  type BenchmarkValue,
  calculateProgress,
  getDistanceToNextLevel 
} from "@/lib/benchmark-utils";

interface StatusIndicatorProps {
  status: MetricStatus;
  value: number;
  benchmark: BenchmarkValue;
  showProgress?: boolean;
  showNextLevel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function StatusIndicator({
  status,
  value,
  benchmark,
  showProgress = false,
  showNextLevel = false,
  size = 'md',
  className = ""
}: StatusIndicatorProps) {
  const colors = getStatusColor(status);
  const statusText = getStatusText(status);
  const progress = calculateProgress(value, benchmark);
  const nextLevel = getDistanceToNextLevel(value, benchmark);

  const sizeClasses = {
    sm: "text-xs px-2 py-1",
    md: "text-sm px-3 py-1",
    lg: "text-base px-4 py-2"
  };

  const iconSize = {
    sm: "w-3 h-3",
    md: "w-4 h-4", 
    lg: "w-5 h-5"
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'excellent':
        return <TrendingUp className={`${iconSize[size]} text-green-600`} />;
      case 'good':
        return <Target className={`${iconSize[size]} text-blue-600`} />;
      case 'average':
        return <TrendingDown className={`${iconSize[size]} text-yellow-600`} />;
      case 'poor':
        return <AlertTriangle className={`${iconSize[size]} text-red-600`} />;
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {/* Основной индикатор статуса */}
      <div className="flex items-center gap-2">
        {getStatusIcon()}
        <Badge 
          variant="outline"
          className={`
            ${colors.bg} ${colors.text} ${colors.border} 
            ${sizeClasses[size]} font-medium
          `}
          data-testid="status-badge"
        >
          {statusText}
        </Badge>
      </div>

      {/* Прогресс-бар */}
      {showProgress && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Прогресс к максимуму</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress 
            value={progress}
            className={`h-2 bg-gray-200 dark:bg-gray-700`}
            style={{
              '--progress-background': colors.progress
            } as React.CSSProperties}
            data-testid="progress-bar"
          />
        </div>
      )}

      {/* Информация о следующем уровне */}
      {showNextLevel && nextLevel && (
        <div className={`
          p-2 rounded-lg border-l-4 
          ${colors.bg} ${colors.border}
        `}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-xs font-medium ${colors.text}`}>
                До уровня "{getStatusText(nextLevel.nextLevel)}"
              </p>
              <p className="text-xs text-muted-foreground">
                Нужно {benchmark.isHigherBetter ? 'улучшить на' : 'снизить на'} {nextLevel.distance.toFixed(1)} {nextLevel.unit}
              </p>
            </div>
            <div className={`p-1 rounded ${colors.bg}`}>
              <Target className="w-3 h-3" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Компонент для отображения сводки по всем метрикам
interface MetricsSummaryProps {
  metrics: Array<{
    name: string;
    status: MetricStatus;
    value: number;
    benchmark: BenchmarkValue;
  }>;
  className?: string;
}

export function MetricsSummary({ metrics, className = "" }: MetricsSummaryProps) {
  const statusCounts = metrics.reduce((acc, metric) => {
    acc[metric.status] = (acc[metric.status] || 0) + 1;
    return acc;
  }, {} as Record<MetricStatus, number>);

  const getOverallStatus = (): MetricStatus => {
    if (statusCounts.excellent >= metrics.length / 2) return 'excellent';
    if (statusCounts.good >= metrics.length / 2) return 'good';
    if (statusCounts.poor >= metrics.length / 2) return 'poor';
    return 'average';
  };

  const overallStatus = getOverallStatus();
  const overallColors = getStatusColor(overallStatus);

  return (
    <div className={`p-4 rounded-lg border ${overallColors.bg} ${overallColors.border} ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <h3 className={`font-semibold ${overallColors.text}`}>
          Общая оценка показателей
        </h3>
        <Badge className={`${overallColors.bg} ${overallColors.text}`}>
          {getStatusText(overallStatus)}
        </Badge>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
        <div className="text-center p-2 bg-green-50 dark:bg-green-900/20 rounded">
          <div className="font-bold text-green-600">{statusCounts.excellent || 0}</div>
          <div className="text-green-700 text-xs">Отлично</div>
        </div>
        <div className="text-center p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
          <div className="font-bold text-blue-600">{statusCounts.good || 0}</div>
          <div className="text-blue-700 text-xs">Хорошо</div>
        </div>
        <div className="text-center p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded">
          <div className="font-bold text-yellow-600">{statusCounts.average || 0}</div>
          <div className="text-yellow-700 text-xs">Норма</div>
        </div>
        <div className="text-center p-2 bg-red-50 dark:bg-red-900/20 rounded">
          <div className="font-bold text-red-600">{statusCounts.poor || 0}</div>
          <div className="text-red-700 text-xs">Ниже нормы</div>
        </div>
      </div>
    </div>
  );
}