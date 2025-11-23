import { useState, useRef, useEffect, useMemo } from 'react';
import Chart, { exportChartToPNG } from './components/Chart';
import Controls from './components/Controls';
import { ChartData, LineStyle, TimeRange, Theme } from './types';
import { processData, getDataRange } from './utils/dataProcessor';
import dataJson from '../data.json';

function App() {
  const chartData = dataJson as ChartData;
  const chartRef = useRef<HTMLDivElement>(null);
  
  const [selectedVariations, setSelectedVariations] = useState<string[]>(
    chartData.variations.map((v) => v.name)
  );
  const [timeRange, setTimeRange] = useState<TimeRange>('day');
  const [lineStyle, setLineStyle] = useState<LineStyle>('line');
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('theme');
    return (saved as Theme) || 'light';
  });
  const [xAxisDomain, setXAxisDomain] = useState<[number, number] | undefined>(undefined);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    setXAxisDomain(undefined);
  }, [timeRange]);

  const processedData = useMemo(() => {
    return processData(
      chartData.data,
      chartData.variations,
      timeRange
    );
  }, [chartData.data, chartData.variations, timeRange]);

  const yAxisDomain = useMemo(() => {
    const range = getDataRange(processedData, selectedVariations);
    return [range.min, range.max] as [number, number];
  }, [processedData, selectedVariations]);

  const handleVariationToggle = (variationName: string) => {
    setSelectedVariations((prev) => {
      if (prev.includes(variationName)) {
        if (prev.length === 1) return prev;
        return prev.filter((name) => name !== variationName);
      } else {
        return [...prev, variationName];
      }
    });
  };

  const handleZoomIn = () => {
    if (!xAxisDomain) {
      const dataLength = processedData.length;
      const center = Math.floor(dataLength / 2);
      const range = Math.max(10, Math.floor(dataLength * 0.3));
      setXAxisDomain([Math.max(0, center - range), Math.min(dataLength - 1, center + range)]);
    } else {
      const [start, end] = xAxisDomain;
      const center = (start + end) / 2;
      const range = (end - start) * 0.7;
      setXAxisDomain([Math.max(0, Math.floor(center - range / 2)), Math.min(processedData.length - 1, Math.ceil(center + range / 2))]);
    }
  };

  const handleZoomOut = () => {
    if (!xAxisDomain) return;
    const [start, end] = xAxisDomain;
    const center = (start + end) / 2;
    const range = (end - start) * 1.4;
    const newStart = Math.max(0, Math.floor(center - range / 2));
    const newEnd = Math.min(processedData.length - 1, Math.ceil(center + range / 2));
    
    if (newEnd - newStart >= processedData.length - 1) {
      setXAxisDomain(undefined);
    } else {
      setXAxisDomain([newStart, newEnd]);
    }
  };

  const handleResetZoom = () => {
    setXAxisDomain(undefined);
  };

  const handleExport = () => {
    exportChartToPNG(chartRef);
  };

  const filteredData = useMemo(() => {
    return processedData.map((point) => {
      const filtered: typeof point = { date: point.date, fullDate: point.fullDate };
      selectedVariations.forEach((variation) => {
        filtered[variation] = point[variation];
      });
      return filtered;
    });
  }, [processedData, selectedVariations]);

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200 ${theme === 'dark' ? 'dark' : ''}`}>
      <div className="w-full mx-auto px-3 sm:px-4 py-4 sm:py-6" style={{ maxWidth: '1300px', minWidth: '671px' }}>
        <header className="mb-4 sm:mb-6">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">A/B test statistics</h1>
        </header>
        
        <Controls
          variations={chartData.variations}
          selectedVariations={selectedVariations}
          onVariationToggle={handleVariationToggle}
          timeRange={timeRange}
          onTimeRangeChange={setTimeRange}
          lineStyle={lineStyle}
          onLineStyleChange={setLineStyle}
          theme={theme}
          onThemeToggle={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          onExport={handleExport}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onResetZoom={handleResetZoom}
        />

        <div className="mt-4 sm:mt-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-2 sm:p-4" style={{ height: '500px', minHeight: '400px' }}>
          <div ref={chartRef} style={{ width: '100%', height: '100%' }}>
            <Chart
              data={filteredData}
              selectedVariations={selectedVariations}
              variations={chartData.variations}
              lineStyle={lineStyle}
              theme={theme}
              yAxisDomain={yAxisDomain}
              xAxisDomain={xAxisDomain}
              onZoomChange={setXAxisDomain}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;

