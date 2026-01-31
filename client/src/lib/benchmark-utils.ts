// Утилиты для работы с эталонными значениями и сравнением метрик

export type MetricType = 'height' | 'weight' | 'bmi' | 'speed' | 'strength' | 'shooting_accuracy' | 'jump_height';
export type Position = 'guard' | 'forward' | 'center' | 'universal';
export type MetricStatus = 'excellent' | 'good' | 'average' | 'poor';

export interface BenchmarkValue {
  metricType: MetricType;
  position: Position;
  ageMin: number;
  ageMax: number;
  excellent: number;
  good: number;
  average: number;
  poor: number;
  unit: string;
  isHigherBetter: boolean; // true если больше = лучше (рост, прыжок), false если меньше = лучше (скорость)
}

// Эталонные значения по возрасту и позиции для баскетбола
export const DEFAULT_BENCHMARKS: BenchmarkValue[] = [
  // Рост (см) - больше лучше
  {
    metricType: 'height',
    position: 'guard',
    ageMin: 14,
    ageMax: 17,
    excellent: 185,
    good: 180,
    average: 175,
    poor: 170,
    unit: 'см',
    isHigherBetter: true
  },
  {
    metricType: 'height',
    position: 'forward',
    ageMin: 14,
    ageMax: 17,
    excellent: 195,
    good: 190,
    average: 185,
    poor: 180,
    unit: 'см',
    isHigherBetter: true
  },
  {
    metricType: 'height',
    position: 'center',
    ageMin: 14,
    ageMax: 17,
    excellent: 205,
    good: 200,
    average: 195,
    poor: 190,
    unit: 'см',
    isHigherBetter: true
  },
  
  // Вес (кг) - в пределах нормы лучше
  {
    metricType: 'weight',
    position: 'guard',
    ageMin: 14,
    ageMax: 17,
    excellent: 75,
    good: 70,
    average: 65,
    poor: 60,
    unit: 'кг',
    isHigherBetter: true
  },
  {
    metricType: 'weight',
    position: 'forward',
    ageMin: 14,
    ageMax: 17,
    excellent: 85,
    good: 80,
    average: 75,
    poor: 70,
    unit: 'кг',
    isHigherBetter: true
  },
  {
    metricType: 'weight',
    position: 'center',
    ageMin: 14,
    ageMax: 17,
    excellent: 95,
    good: 90,
    average: 85,
    poor: 80,
    unit: 'кг',
    isHigherBetter: true
  },

  // Скорость на 100м (сек) - меньше лучше
  {
    metricType: 'speed',
    position: 'guard',
    ageMin: 14,
    ageMax: 17,
    excellent: 4.0,
    good: 4.3,
    average: 4.6,
    poor: 5.0,
    unit: 'сек',
    isHigherBetter: false
  },
  {
    metricType: 'speed',
    position: 'forward',
    ageMin: 14,
    ageMax: 17,
    excellent: 4.2,
    good: 4.5,
    average: 4.8,
    poor: 5.2,
    unit: 'сек',
    isHigherBetter: false
  },
  {
    metricType: 'speed',
    position: 'center',
    ageMin: 14,
    ageMax: 17,
    excellent: 4.5,
    good: 4.8,
    average: 5.1,
    poor: 5.5,
    unit: 'сек',
    isHigherBetter: false
  },

  // Сила - жим лежа (кг) - больше лучше
  {
    metricType: 'strength',
    position: 'guard',
    ageMin: 14,
    ageMax: 17,
    excellent: 90,
    good: 80,
    average: 70,
    poor: 60,
    unit: 'кг',
    isHigherBetter: true
  },
  {
    metricType: 'strength',
    position: 'forward',
    ageMin: 14,
    ageMax: 17,
    excellent: 100,
    good: 90,
    average: 80,
    poor: 70,
    unit: 'кг',
    isHigherBetter: true
  },
  {
    metricType: 'strength',
    position: 'center',
    ageMin: 14,
    ageMax: 17,
    excellent: 110,
    good: 100,
    average: 90,
    poor: 80,
    unit: 'кг',
    isHigherBetter: true
  },

  // Точность броска (%) - больше лучше
  {
    metricType: 'shooting_accuracy',
    position: 'guard',
    ageMin: 14,
    ageMax: 17,
    excellent: 85,
    good: 80,
    average: 75,
    poor: 70,
    unit: '%',
    isHigherBetter: true
  },
  {
    metricType: 'shooting_accuracy',
    position: 'forward',
    ageMin: 14,
    ageMax: 17,
    excellent: 80,
    good: 75,
    average: 70,
    poor: 65,
    unit: '%',
    isHigherBetter: true
  },
  {
    metricType: 'shooting_accuracy',
    position: 'center',
    ageMin: 14,
    ageMax: 17,
    excellent: 75,
    good: 70,
    average: 65,
    poor: 60,
    unit: '%',
    isHigherBetter: true
  },

  // Прыжок в высоту (см) - больше лучше
  {
    metricType: 'jump_height',
    position: 'guard',
    ageMin: 14,
    ageMax: 17,
    excellent: 75,
    good: 70,
    average: 65,
    poor: 60,
    unit: 'см',
    isHigherBetter: true
  },
  {
    metricType: 'jump_height',
    position: 'forward',
    ageMin: 14,
    ageMax: 17,
    excellent: 80,
    good: 75,
    average: 70,
    poor: 65,
    unit: 'см',
    isHigherBetter: true
  },
  {
    metricType: 'jump_height',
    position: 'center',
    ageMin: 14,
    ageMax: 17,
    excellent: 70,
    good: 65,
    average: 60,
    poor: 55,
    unit: 'см',
    isHigherBetter: true
  },
];

/**
 * Найти эталонные значения для конкретной метрики
 */
export function getBenchmarkForMetric(
  metricType: MetricType,
  position: Position,
  age: number
): BenchmarkValue | null {
  return DEFAULT_BENCHMARKS.find(
    benchmark => 
      benchmark.metricType === metricType &&
      benchmark.position === position &&
      age >= benchmark.ageMin &&
      age <= benchmark.ageMax
  ) || null;
}

/**
 * Определить статус метрики на основе значения и эталонов
 */
export function getMetricStatus(
  value: number,
  benchmark: BenchmarkValue
): MetricStatus {
  const { excellent, good, average, poor, isHigherBetter } = benchmark;

  if (isHigherBetter) {
    if (value >= excellent) return 'excellent';
    if (value >= good) return 'good';
    if (value >= average) return 'average';
    return 'poor';
  } else {
    // Для метрик где меньше = лучше (например, скорость)
    if (value <= excellent) return 'excellent';
    if (value <= good) return 'good';
    if (value <= average) return 'average';
    return 'poor';
  }
}

/**
 * Получить цвет для статуса метрики
 */
export function getStatusColor(status: MetricStatus): {
  bg: string;
  text: string;
  border: string;
  progress: string;
} {
  switch (status) {
    case 'excellent':
      return {
        bg: 'bg-green-50 dark:bg-green-900/20',
        text: 'text-green-700 dark:text-green-400',
        border: 'border-green-200 dark:border-green-800',
        progress: 'bg-green-500'
      };
    case 'good':
      return {
        bg: 'bg-blue-50 dark:bg-blue-900/20',
        text: 'text-blue-700 dark:text-blue-400',
        border: 'border-blue-200 dark:border-blue-800',
        progress: 'bg-blue-500'
      };
    case 'average':
      return {
        bg: 'bg-yellow-50 dark:bg-yellow-900/20',
        text: 'text-yellow-700 dark:text-yellow-400',
        border: 'border-yellow-200 dark:border-yellow-800',
        progress: 'bg-yellow-500'
      };
    case 'poor':
      return {
        bg: 'bg-red-50 dark:bg-red-900/20',
        text: 'text-red-700 dark:text-red-400',
        border: 'border-red-200 dark:border-red-800',
        progress: 'bg-red-500'
      };
  }
}

/**
 * Получить текст для статуса метрики
 */
export function getStatusText(status: MetricStatus): string {
  switch (status) {
    case 'excellent': return 'Отлично';
    case 'good': return 'Хорошо';
    case 'average': return 'Норма';
    case 'poor': return 'Ниже нормы';
  }
}

/**
 * Рассчитать прогресс относительно эталона в процентах
 */
export function calculateProgress(
  value: number,
  benchmark: BenchmarkValue
): number {
  const { excellent, poor, isHigherBetter } = benchmark;
  
  if (isHigherBetter) {
    // Для метрик где больше = лучше
    const range = excellent - poor;
    const progress = ((value - poor) / range) * 100;
    return Math.max(0, Math.min(100, progress));
  } else {
    // Для метрик где меньше = лучше (например, скорость)
    const range = poor - excellent;
    const progress = ((poor - value) / range) * 100;
    return Math.max(0, Math.min(100, progress));
  }
}

/**
 * Рассчитать расстояние до следующего уровня
 */
export function getDistanceToNextLevel(
  value: number,
  benchmark: BenchmarkValue
): { nextLevel: MetricStatus; distance: number; unit: string } | null {
  const status = getMetricStatus(value, benchmark);
  const { excellent, good, average, poor, isHigherBetter, unit } = benchmark;
  
  if (status === 'excellent') {
    return null; // Уже на максимальном уровне
  }
  
  let nextLevel: MetricStatus;
  let targetValue: number;
  
  if (isHigherBetter) {
    switch (status) {
      case 'poor':
        nextLevel = 'average';
        targetValue = average;
        break;
      case 'average':
        nextLevel = 'good';
        targetValue = good;
        break;
      case 'good':
        nextLevel = 'excellent';
        targetValue = excellent;
        break;
      default:
        return null;
    }
    return {
      nextLevel,
      distance: targetValue - value,
      unit
    };
  } else {
    switch (status) {
      case 'poor':
        nextLevel = 'average';
        targetValue = average;
        break;
      case 'average':
        nextLevel = 'good';
        targetValue = good;
        break;
      case 'good':
        nextLevel = 'excellent';
        targetValue = excellent;
        break;
      default:
        return null;
    }
    return {
      nextLevel,
      distance: value - targetValue,
      unit
    };
  }
}

/**
 * Получить позицию из строкового значения
 */
export function getPositionFromString(position: string): Position {
  switch (position.toLowerCase()) {
    case 'разыгрывающий':
    case 'guard':
      return 'guard';
    case 'форвард':
    case 'forward':
      return 'forward';
    case 'центровой':
    case 'center':
      return 'center';
    default:
      return 'universal';
  }
}

/**
 * Получить тип метрики из строкового значения
 */
export function getMetricTypeFromString(metric: string): MetricType | null {
  switch (metric.toLowerCase()) {
    case 'height':
    case 'рост':
      return 'height';
    case 'weight':
    case 'вес':
      return 'weight';
    case 'bmi':
    case 'имт':
      return 'bmi';
    case 'speed':
    case 'скорость':
      return 'speed';
    case 'strength':
    case 'сила':
      return 'strength';
    case 'shooting_accuracy':
    case 'точность':
      return 'shooting_accuracy';
    case 'jump_height':
    case 'прыжок':
      return 'jump_height';
    default:
      return null;
  }
}