import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface MetricCardProps {
  title: string;
  currentValue: number;
  previousValue?: number;
  benchmarkValue: number;
  unit: string;
  icon: React.ReactNode;
  status: 'excellent' | 'good' | 'average' | 'poor';
  isHigherBetter?: boolean; // true для метрик где больше = лучше (рост, прыжок), false для скорости
}

export default function MetricCard({
  title,
  currentValue,
  previousValue,
  benchmarkValue,
  unit,
  icon,
  status,
  isHigherBetter = true
}: MetricCardProps) {
  
  // Расчет прогресса относительно эталона
  const getProgressPercentage = () => {
    if (isHigherBetter) {
      return Math.min((currentValue / benchmarkValue) * 100, 100);
    } else {
      // Для метрик где меньше = лучше (например, скорость)
      return Math.min((benchmarkValue / currentValue) * 100, 100);
    }
  };

  // Расчет изменения с предыдущим измерением
  const getChangeInfo = () => {
    if (previousValue === undefined) return null;
    
    const change = currentValue - previousValue;
    const changePercent = Math.abs((change / previousValue) * 100);
    
    if (Math.abs(change) < 0.01) {
      return { type: 'neutral', text: 'Без изменений', icon: <Minus className="w-3 h-3" /> };
    }
    
    const isImprovement = isHigherBetter ? change > 0 : change < 0;
    
    return {
      type: isImprovement ? 'positive' : 'negative',
      text: `${changePercent.toFixed(1)}%`,
      icon: isImprovement ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />
    };
  };

  const getStatusColor = () => {
    switch (status) {
      case 'excellent': return 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400';
      case 'good': return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400';
      case 'average': return 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'poor': return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'excellent': return 'Отлично';
      case 'good': return 'Хорошо';
      case 'average': return 'Норма';
      case 'poor': return 'Ниже нормы';
    }
  };

  const progressPercentage = getProgressPercentage();
  const changeInfo = getChangeInfo();

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center justify-between">
          <div className="flex items-center gap-2">
            {icon}
            <span>{title}</span>
          </div>
          <Badge 
            variant="outline" 
            className={getStatusColor()}
            data-testid={`metric-status-${title.toLowerCase().replace(/\s+/g, '-')}`}
          >
            {getStatusText()}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Текущее значение */}
        <div className="flex items-baseline justify-between">
          <div>
            <span 
              className="text-2xl font-bold text-foreground"
              data-testid={`metric-value-${title.toLowerCase().replace(/\s+/g, '-')}`}
            >
              {currentValue}
            </span>
            <span className="text-sm text-muted-foreground ml-1">{unit}</span>
          </div>
          
          {/* Изменение с предыдущим измерением */}
          {changeInfo && (
            <div className={`flex items-center gap-1 text-sm ${
              changeInfo.type === 'positive' ? 'text-green-600' :
              changeInfo.type === 'negative' ? 'text-red-600' : 'text-gray-500'
            }`}>
              {changeInfo.icon}
              <span>{changeInfo.text}</span>
            </div>
          )}
        </div>

        {/* Прогресс-бар */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Прогресс к эталону</span>
            <span>{Math.round(progressPercentage)}%</span>
          </div>
          <Progress 
            value={progressPercentage} 
            className={`h-2 ${
              status === 'excellent' ? '[&>div]:bg-green-500' :
              status === 'good' ? '[&>div]:bg-blue-500' :
              status === 'average' ? '[&>div]:bg-yellow-500' :
              '[&>div]:bg-red-500'
            }`}
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Текущий: {currentValue}{unit}</span>
            <span>Эталон: {benchmarkValue}{unit}</span>
          </div>
        </div>

        {/* Дополнительная информация */}
        <div className="text-xs text-muted-foreground">
          {isHigherBetter ? (
            currentValue >= benchmarkValue ? 
              `Превышает эталон на ${((currentValue - benchmarkValue) / benchmarkValue * 100).toFixed(1)}%` :
              `До эталона: ${(benchmarkValue - currentValue).toFixed(1)}${unit}`
          ) : (
            currentValue <= benchmarkValue ?
              `Лучше эталона на ${((benchmarkValue - currentValue) / benchmarkValue * 100).toFixed(1)}%` :
              `Хуже эталона на ${((currentValue - benchmarkValue) / benchmarkValue * 100).toFixed(1)}%`
          )}
        </div>
      </CardContent>
    </Card>
  );
}