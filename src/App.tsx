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
  const [zoomLevel, setZoomLevel] = useState(1);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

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
    setZoomLevel((prev) => Math.min(prev + 0.1, 2));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => Math.max(prev - 0.1, 0.5));
  };

  const handleResetZoom = () => {
    setZoomLevel(1);
  };

  const handleExport = () => {
    exportChartToPNG(chartRef);
  };

  const filteredData = processedData.map((point) => {
    const filtered: typeof point = { date: point.date, fullDate: point.fullDate };
    selectedVariations.forEach((variation) => {
      filtered[variation] = point[variation];
    });
    return filtered;
  });

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200 ${theme === 'dark' ? 'dark' : ''}`}>
      <div className="w-full mx-auto px-3 sm:px-4 py-4 sm:py-6" style={{ maxWidth: '1300px', minWidth: '671px' }}>
        <header className="mb-4 sm:mb-6">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Group 13998</h1>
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

        <div 
          ref={chartRef} 
          className="mt-4 sm:mt-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-2 sm:p-4"
          style={{ height: `${500 * zoomLevel}px`, minHeight: '400px', maxHeight: '1000px' }}
        >
          <div style={{ width: '100%', height: '100%' }}>
            <Chart
              data={filteredData}
              selectedVariations={selectedVariations}
              variations={chartData.variations}
              lineStyle={lineStyle}
              theme={theme}
              yAxisDomain={yAxisDomain}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;

