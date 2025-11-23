import { format, startOfWeek, parseISO } from 'date-fns';
import { DataPoint, ProcessedDataPoint, Variation, TimeRange } from '../types';

export function calculateConversionRate(conversions: number, visits: number): number {
  if (visits === 0) return 0;
  return (conversions / visits) * 100;
}

export function processData(
  data: DataPoint[],
  variations: Variation[],
  timeRange: TimeRange
): ProcessedDataPoint[] {
  if (timeRange === 'day') {
    return processDailyData(data, variations);
  } else {
    return processWeeklyData(data, variations);
  }
}

function processDailyData(
  data: DataPoint[],
  variations: Variation[]
): ProcessedDataPoint[] {
  return data.map((point) => {
    const result: ProcessedDataPoint = {
      date: format(parseISO(point.date), 'dd MMM'),
      fullDate: point.date,
    };

    variations.forEach((variation) => {
      const key = variation.id?.toString() || '0';
      const visits = point.visits[key] || 0;
      const conversions = point.conversions[key] || 0;
      const conversionRate = calculateConversionRate(conversions, visits);
      result[variation.name] = Number(conversionRate.toFixed(2));
    });

    return result;
  });
}

function processWeeklyData(
  data: DataPoint[],
  variations: Variation[]
): ProcessedDataPoint[] {
  const weeklyMap = new Map<string, {
    visits: Record<string, number>;
    conversions: Record<string, number>;
  }>();

  data.forEach((point) => {
    const date = parseISO(point.date);
    const weekStart = startOfWeek(date, { weekStartsOn: 1 });
    const weekKey = format(weekStart, 'yyyy-MM-dd');

    if (!weeklyMap.has(weekKey)) {
      weeklyMap.set(weekKey, {
        visits: {},
        conversions: {},
      });
    }

    const weekData = weeklyMap.get(weekKey)!;
    variations.forEach((variation) => {
      const key = variation.id?.toString() || '0';
      weekData.visits[key] = (weekData.visits[key] || 0) + (point.visits[key] || 0);
      weekData.conversions[key] = (weekData.conversions[key] || 0) + (point.conversions[key] || 0);
    });
  });

  return Array.from(weeklyMap.entries()).map(([weekKey, weekData]) => {
    const date = parseISO(weekKey);
    const result: ProcessedDataPoint = {
      date: format(date, 'dd MMM'),
      fullDate: weekKey,
    };

    variations.forEach((variation) => {
      const key = variation.id?.toString() || '0';
      const visits = weekData.visits[key] || 0;
      const conversions = weekData.conversions[key] || 0;
      const conversionRate = calculateConversionRate(conversions, visits);
      result[variation.name] = Number(conversionRate.toFixed(2));
    });

    return result;
  });
}

export function getDataRange(
  data: ProcessedDataPoint[],
  selectedVariations: string[]
): { min: number; max: number } {
  if (data.length === 0) return { min: 0, max: 100 };

  let min = Infinity;
  let max = -Infinity;

  data.forEach((point) => {
    selectedVariations.forEach((variation) => {
      const value = point[variation] as number;
      if (typeof value === 'number') {
        min = Math.min(min, value);
        max = Math.max(max, value);
      }
    });
  });

  if (min === Infinity || max === -Infinity) {
    return { min: 0, max: 100 };
  }

  const padding = (max - min) * 0.1;
  return {
    min: Math.max(0, min - padding),
    max: max + padding,
  };
}

