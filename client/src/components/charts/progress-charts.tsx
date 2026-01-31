import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { useState } from "react";
import { PlayerMetrics } from "@shared/schema";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { TrendingUp, Activity, BarChart3 } from "lucide-react";

interface ProgressChartsProps {
  metrics: PlayerMetrics[];
  playerId: string;
}

export default function ProgressCharts({ metrics, playerId }: ProgressChartsProps) {
  const [selectedMetric, setSelectedMetric] = useState<string>("height");

  // Сортируем метрики по дате
  const sortedMetrics = [...metrics].sort((a, b) => 
    new Date(a.recordDate).getTime() - new Date(b.recordDate).getTime()
  );

  // Список доступных метрик для отображения
  const availableMetrics = [
    { value: "height", label: "Рост (см)", color: "#3b82f6", unit: "см" },
    { value: "weight", label: "Вес (кг)", color: "#10b981", unit: "кг" },
    { value: "speed", label: "Скорость (сек)", color: "#8b5cf6", unit: "сек" },
    { value: "shootingAccuracy", label: "Точность бросков (%)", color: "#f59e0b", unit: "%" },
    { value: "strength", label: "Сила (1-10)", color: "#ef4444", unit: "" },
    { value: "jumpHeight", label: "Высота прыжка (см)", color: "#06b6d4", unit: "см" },
    { value: "bmi", label: "ИМТ", color: "#84cc16", unit: "" }
  ];

  const currentMetric = availableMetrics.find(m => m.value === selectedMetric);

  // Подготавливаем данные для графика
  const chartData = sortedMetrics
    .filter(metric => metric[selectedMetric as keyof PlayerMetrics] !== null)
    .map(metric => ({
      date: format(new Date(metric.recordDate), "dd MMM", { locale: ru }),
      fullDate: metric.recordDate,
      value: metric[selectedMetric as keyof PlayerMetrics] as number,
      notes: metric.notes
    }));

  // Функция для кастомного tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-gray-800 p-3 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg">
          <p className="font-medium">{label}</p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {format(new Date(data.fullDate), "dd MMMM yyyy", { locale: ru })}
          </p>
          <p className="font-semibold" style={{ color: currentMetric?.color }}>
            {payload[0].value} {currentMetric?.unit}
          </p>
          {data.notes && (
            <p className="text-xs text-gray-500 mt-1 max-w-48">
              {data.notes}
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  // Если нет метрик, показываем сообщение
  if (!metrics || metrics.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Динамика развития
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center py-8">
          <Activity className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">
            Добавьте метрики для отображения графиков прогресса
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          Динамика развития
        </CardTitle>
        <div className="flex items-center gap-4">
          <Select value={selectedMetric} onValueChange={setSelectedMetric}>
            <SelectTrigger className="w-64">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {availableMetrics.map(metric => (
                <SelectItem key={metric.value} value={metric.value}>
                  {metric.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {chartData.length > 0 ? (
          <div className="space-y-6">
            {/* Основной график */}
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id={`gradient-${selectedMetric}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={currentMetric?.color} stopOpacity={0.3}/>
                      <stop offset="95%" stopColor={currentMetric?.color} stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis 
                    dataKey="date" 
                    stroke="#6b7280"
                    fontSize={12}
                  />
                  <YAxis 
                    stroke="#6b7280"
                    fontSize={12}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={currentMetric?.color}
                    strokeWidth={3}
                    fill={`url(#gradient-${selectedMetric})`}
                    dot={{ fill: currentMetric?.color, strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: currentMetric?.color, strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Статистика изменений */}
            {chartData.length > 1 && (
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="text-center">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Первое значение</p>
                  <p className="text-lg font-semibold" style={{ color: currentMetric?.color }}>
                    {chartData[0].value} {currentMetric?.unit}
                  </p>
                  <p className="text-xs text-gray-500">{chartData[0].date}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Текущее значение</p>
                  <p className="text-lg font-semibold" style={{ color: currentMetric?.color }}>
                    {chartData[chartData.length - 1].value} {currentMetric?.unit}
                  </p>
                  <p className="text-xs text-gray-500">{chartData[chartData.length - 1].date}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600 dark:text-gray-400">Изменение</p>
                  <div className="flex items-center justify-center gap-1">
                    {(() => {
                      const change = chartData[chartData.length - 1].value - chartData[0].value;
                      const isPositive = change > 0;
                      const isSpeed = selectedMetric === "speed"; // Для скорости меньше = лучше
                      const isImprovement = isSpeed ? change < 0 : change > 0;
                      
                      return (
                        <>
                          <TrendingUp 
                            className={`w-4 h-4 ${
                              isImprovement 
                                ? 'text-green-500 rotate-0' 
                                : 'text-red-500 rotate-180'
                            }`} 
                          />
                          <p className={`text-lg font-semibold ${
                            isImprovement ? 'text-green-500' : 'text-red-500'
                          }`}>
                            {isPositive ? '+' : ''}{change.toFixed(1)} {currentMetric?.unit}
                          </p>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <Activity className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400">
              Нет данных для выбранной метрики
            </p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
              Выберите другую метрику или добавьте новые измерения
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}