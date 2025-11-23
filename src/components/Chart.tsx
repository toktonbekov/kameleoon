import { useRef, useState, useCallback, useMemo, useEffect } from 'react';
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
  xAxisDomain?: [number, number];
  onZoomChange?: (domain: [number, number] | undefined) => void;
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
  xAxisDomain,
  onZoomChange,
}: ChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const isPanningRef = useRef(false);
  const panStartXRef = useRef<number | null>(null);
  const panStartDomainRef = useRef<[number, number] | null>(null);

  const handleMouseMove = useCallback((state: any) => {
    if (!isPanningRef.current) {
      if (state && state.activeTooltipIndex !== undefined) {
        const newIndex = state.activeTooltipIndex;
        setActiveIndex((prevIndex) => prevIndex !== newIndex ? newIndex : prevIndex);
      }
    }
  }, []);

  const handleGlobalMouseMove = useCallback((e: MouseEvent) => {
    if (isPanningRef.current && panStartXRef.current !== null && panStartDomainRef.current !== null && onZoomChange && xAxisDomain) {
      const deltaX = e.clientX - panStartXRef.current;
      const containerWidth = chartRef.current?.clientWidth || 800;
      const domainRange = panStartDomainRef.current[1] - panStartDomainRef.current[0];
      
      const dataDelta = Math.round((deltaX / containerWidth) * domainRange);
      
      const newStart = Math.max(0, panStartDomainRef.current[0] - dataDelta);
      const newEnd = Math.min(data.length - 1, panStartDomainRef.current[1] - dataDelta);
      
      if (newStart >= 0 && newEnd < data.length && newEnd - newStart === domainRange) {
        onZoomChange([newStart, newEnd]);
      }
    }
  }, [onZoomChange, data.length, xAxisDomain]);

  const handleGlobalMouseUp = useCallback(() => {
    isPanningRef.current = false;
    setIsPanning(false);
    panStartXRef.current = null;
    panStartDomainRef.current = null;
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button === 0 && xAxisDomain) {
      isPanningRef.current = true;
      setIsPanning(true);
      panStartXRef.current = e.clientX;
      panStartDomainRef.current = xAxisDomain;
      e.preventDefault();
      e.stopPropagation();
    }
  }, [xAxisDomain]);

  const handleMouseLeave = useCallback(() => {
    setActiveIndex(null);
    if (isPanningRef.current) {
      isPanningRef.current = false;
      setIsPanning(false);
      panStartXRef.current = null;
      panStartDomainRef.current = null;
    }
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleGlobalMouseMove);
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [handleGlobalMouseMove, handleGlobalMouseUp]);

  const handleWheel = useCallback((e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!onZoomChange || data.length === 0) return;

    const delta = e.deltaY > 0 ? 1.1 : 0.9;
    const currentDomain = xAxisDomain || [0, data.length - 1];
    const [start, end] = currentDomain;
    const range = end - start;
    const center = (start + end) / 2;
    
    const newRange = range * delta;
    const minRange = Math.max(5, Math.floor(data.length * 0.1));
    const maxRange = data.length - 1;
    
    if (newRange < minRange) {
      return;
    }
    
    if (newRange >= maxRange) {
      onZoomChange(undefined);
      return;
    }
    
    const newStart = Math.max(0, Math.floor(center - newRange / 2));
    const newEnd = Math.min(data.length - 1, Math.ceil(center + newRange / 2));
    
    onZoomChange([newStart, newEnd]);
  }, [data, xAxisDomain, onZoomChange]);

  const ChartComponent = lineStyle === 'area' ? ComposedChart : LineChart;

  const chartData = useMemo(() => {
    return xAxisDomain ? data.slice(xAxisDomain[0], xAxisDomain[1] + 1) : data;
  }, [data, xAxisDomain]);

  if (!data || data.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center text-gray-500 dark:text-gray-400 min-h-[400px]">
        No data to display
      </div>
    );
  }

  if (selectedVariations.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center text-gray-500 dark:text-gray-400 min-h-[400px]">
        Select at least one variation
      </div>
    );
  }

  return (
    <div
      ref={chartRef}
      className="w-full h-full"
      style={{ height: '100%', minHeight: '400px', cursor: isPanning ? 'grabbing' : xAxisDomain ? 'grab' : 'default' }}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseLeave={handleMouseLeave}
    >
      <ResponsiveContainer width="100%" height="100%">
        <ChartComponent
          data={chartData}
          margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
          onMouseMove={handleMouseMove}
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
          {activeIndex !== null && activeIndex < chartData.length && (
            <ReferenceLine
              x={chartData[activeIndex]?.date}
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
                  isAnimationActive={false}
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
                isAnimationActive={false}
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

