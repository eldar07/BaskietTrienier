import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface MetricDataPoint {
  date: string;
  value: number;
  recordDate: Date;
}

interface ProgressChartProps {
  title: string;
  data: MetricDataPoint[];
  unit: string;
  color?: string;
  targetValue?: number;
  className?: string;
}

export default function ProgressChart({
  title,
  data,
  unit,
  color = '#3b82f6',
  targetValue,
  className = ""
}: ProgressChartProps) {
  
  // Сортируем данные по дате
  const sortedData = [...data].sort((a, b) => 
    new Date(a.recordDate).getTime() - new Date(b.recordDate).getTime()
  );

  // Расчет трендов
  const calculateTrend = () => {
    if (sortedData.length < 2) return null;
    
    const first = sortedData[0].value;
    const last = sortedData[sortedData.length - 1].value;
    const change = last - first;
    const changePercent = (change / first) * 100;
    
    return {
      change,
      changePercent,
      isPositive: change > 0
    };
  };

  const trend = calculateTrend();

  const formatTooltipValue = (value: number) => [`${value} ${unit}`, title];

  const formatTooltipLabel = (label: string) => {
    const dataPoint = sortedData.find(d => d.date === label);
    if (dataPoint) {
      return format(dataPoint.recordDate, 'dd MMMM yyyy', { locale: ru });
    }
    return label;
  };

  // Данные для отображения целевой линии
  const chartData = sortedData.map(point => ({
    ...point,
    target: targetValue
  }));

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            <span>{title}</span>
          </div>
          {trend && (
            <div className={`text-sm flex items-center gap-1 ${
              trend.isPositive ? 'text-green-600' : 'text-red-600'
            }`}>
              <span className={trend.isPositive ? 'text-green-600' : 'text-red-600'}>
                {trend.isPositive ? '↗' : '↘'} {Math.abs(trend.changePercent).toFixed(1)}%
              </span>
            </div>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {sortedData.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
            <Calendar className="w-12 h-12 mb-4 opacity-50" />
            <p className="text-center">
              Нет данных для отображения
              <br />
              <span className="text-sm">Добавьте первые измерения для построения графика</span>
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Статистика */}
            {sortedData.length > 0 && (
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div className="text-center p-2 bg-muted rounded">
                  <div className="font-semibold">{sortedData[sortedData.length - 1].value} {unit}</div>
                  <div className="text-muted-foreground">Текущий</div>
                </div>
                <div className="text-center p-2 bg-muted rounded">
                  <div className="font-semibold">
                    {Math.max(...sortedData.map(d => d.value))} {unit}
                  </div>
                  <div className="text-muted-foreground">Лучший</div>
                </div>
                <div className="text-center p-2 bg-muted rounded">
                  <div className="font-semibold">{sortedData.length}</div>
                  <div className="text-muted-foreground">Измерений</div>
                </div>
              </div>
            )}

            {/* График */}
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => {
                      const dataPoint = sortedData.find(d => d.date === value);
                      if (dataPoint) {
                        return format(dataPoint.recordDate, 'dd.MM', { locale: ru });
                      }
                      return value;
                    }}
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }}
                    domain={['dataMin - 5', 'dataMax + 5']}
                  />
                  <Tooltip 
                    formatter={formatTooltipValue}
                    labelFormatter={formatTooltipLabel}
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Legend />
                  
                  {/* Основная линия данных */}
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke={color}
                    strokeWidth={3}
                    dot={{ fill: color, strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: color }}
                    name={title}
                  />
                  
                  {/* Целевая линия */}
                  {targetValue && (
                    <Line
                      type="monotone"
                      dataKey="target"
                      stroke="#ef4444"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={false}
                      name="Цель"
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Дополнительная информация */}
            {trend && (
              <div className="text-xs text-muted-foreground text-center">
                {trend.isPositive ? 'Улучшение' : 'Снижение'} на {Math.abs(trend.change).toFixed(1)} {unit} 
                {' '}({Math.abs(trend.changePercent).toFixed(1)}%) за период измерений
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Компонент для сравнения нескольких метрик
interface MultiMetricChartProps {
  title: string;
  datasets: Array<{
    name: string;
    data: MetricDataPoint[];
    color: string;
    unit: string;
  }>;
  className?: string;
}

export function MultiMetricChart({ title, datasets, className = "" }: MultiMetricChartProps) {
  // Объединяем данные по датам
  const allDates = Array.from(
    new Set(
      datasets.flatMap(dataset => 
        dataset.data.map(point => point.date)
      )
    )
  ).sort();

  const chartData = allDates.map(date => {
    const dataPoint: any = { date };
    datasets.forEach(dataset => {
      const point = dataset.data.find(p => p.date === date);
      if (point) {
        dataPoint[dataset.name] = point.value;
      }
    });
    return dataPoint;
  });

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
            <Calendar className="w-12 h-12 mb-4 opacity-50" />
            <p className="text-center">Нет данных для сравнения</p>
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Legend />
                
                {datasets.map((dataset, index) => (
                  <Line
                    key={dataset.name}
                    type="monotone"
                    dataKey={dataset.name}
                    stroke={dataset.color}
                    strokeWidth={2}
                    dot={{ fill: dataset.color, strokeWidth: 2, r: 3 }}
                    name={`${dataset.name} (${dataset.unit})`}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}