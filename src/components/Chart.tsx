import { useRef, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Area,
  ComposedChart,
} from 'recharts';
import { ProcessedDataPoint, LineStyle, Variation } from '../types';
import CustomTooltip from './CustomTooltip';

interface ChartProps {
  data: ProcessedDataPoint[];
  selectedVariations: string[];
  variations: Variation[];
  lineStyle: LineStyle;
  theme: 'light' | 'dark';
  yAxisDomain?: [number, number];
}

const COLORS: Record<string, string> = {
  'Original': '#000000',
  'Variation A': '#3B82F6',
  'Variation B': '#F97316',
  'Variation C': '#8B5CF6',
};

export default function Chart({
  data,
  selectedVariations,
  variations,
  lineStyle,
  theme,
  yAxisDomain,
}: ChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const handleMouseMove = (state: any) => {
    if (state && state.activeTooltipIndex !== undefined) {
      setActiveIndex(state.activeTooltipIndex);
    }
  };

  const handleMouseLeave = () => {
    setActiveIndex(null);
  };

  const ChartComponent = lineStyle === 'area' ? ComposedChart : LineChart;

  if (!data || data.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center text-gray-500 dark:text-gray-400 min-h-[400px]">
        Нет данных для отображения
      </div>
    );
  }

  if (selectedVariations.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center text-gray-500 dark:text-gray-400 min-h-[400px]">
        Выберите хотя бы одну вариацию
      </div>
    );
  }

  return (
    <div
      ref={chartRef}
      className="w-full h-full"
      style={{ height: '100%', minHeight: '400px' }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <ChartComponent
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke={theme === 'dark' ? '#374151' : '#E5E7EB'}
          />
          <XAxis
            dataKey="date"
            stroke={theme === 'dark' ? '#9CA3AF' : '#6B7280'}
            tick={{ fill: theme === 'dark' ? '#9CA3AF' : '#6B7280', fontSize: 12 }}
          />
          <YAxis
            domain={yAxisDomain || [0, 'auto']}
            stroke={theme === 'dark' ? '#9CA3AF' : '#6B7280'}
            tick={{ fill: theme === 'dark' ? '#9CA3AF' : '#6B7280', fontSize: 12 }}
            tickFormatter={(value) => `${value}%`}
          />
          <Tooltip
            content={<CustomTooltip theme={theme} />}
            cursor={{ stroke: theme === 'dark' ? '#6B7280' : '#9CA3AF', strokeWidth: 1 }}
          />
          {activeIndex !== null && (
            <ReferenceLine
              x={data[activeIndex]?.date}
              stroke={theme === 'dark' ? '#6B7280' : '#9CA3AF'}
              strokeDasharray="3 3"
            />
          )}
          {selectedVariations.map((variationName) => {
            const variation = variations.find((v) => v.name === variationName);
            if (!variation) return null;

            const color = COLORS[variationName] || '#000000';

            if (lineStyle === 'area') {
              return (
                <Area
                  key={variationName}
                  type="monotone"
                  dataKey={variationName}
                  stroke={color}
                  fill={color}
                  fillOpacity={0.2}
                  strokeWidth={2}
                />
              );
            }

            return (
              <Line
                key={variationName}
                type={lineStyle === 'smooth' ? 'monotone' : 'linear'}
                dataKey={variationName}
                stroke={color}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6 }}
              />
            );
          })}
        </ChartComponent>
      </ResponsiveContainer>
    </div>
  );
}

export function exportChartToPNG(chartRef: React.RefObject<HTMLDivElement>) {
  if (!chartRef.current) return;

  const svg = chartRef.current.querySelector('svg');
  if (!svg) return;

  const svgData = new XMLSerializer().serializeToString(svg);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const img = new Image();

  canvas.width = svg.clientWidth || 1200;
  canvas.height = svg.clientHeight || 600;

  img.onload = () => {
    if (ctx) {
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      const png = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `ab-test-chart-${Date.now()}.png`;
      link.href = png;
      link.click();
    }
  };

  img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
}

