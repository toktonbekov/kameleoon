import { Variation, LineStyle, TimeRange, Theme } from '../types';

interface ControlsProps {
  variations: Variation[];
  selectedVariations: string[];
  onVariationToggle: (variationName: string) => void;
  timeRange: TimeRange;
  onTimeRangeChange: (range: TimeRange) => void;
  lineStyle: LineStyle;
  onLineStyleChange: (style: LineStyle) => void;
  theme: Theme;
  onThemeToggle: () => void;
  onExport: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
}

export default function Controls({
  variations,
  selectedVariations,
  onVariationToggle,
  timeRange,
  onTimeRangeChange,
  lineStyle,
  onLineStyleChange,
  theme,
  onThemeToggle,
  onExport,
  onZoomIn,
  onZoomOut,
  onResetZoom,
}: ControlsProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-3 sm:p-4 mb-4 sm:mb-6">
      <div className="flex flex-wrap gap-3 sm:gap-4 mb-3 sm:mb-4">
        <div className="flex flex-col gap-2 w-full sm:min-w-[200px] sm:w-auto">
          <label className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Вариации:</label>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {variations.map((variation) => {
              const isSelected = selectedVariations.includes(variation.name);
              const isDisabled = isSelected && selectedVariations.length === 1;
              return (
                <label 
                  key={variation.name} 
                  className={`flex items-center gap-2 cursor-pointer ${
                    isDisabled ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onVariationToggle(variation.name)}
                    disabled={isDisabled}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                  />
                  <span className="text-xs sm:text-sm text-gray-700 dark:text-gray-300">{variation.name}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Период:</label>
          <select
            value={timeRange}
            onChange={(e) => onTimeRangeChange(e.target.value as TimeRange)}
            className="px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md bg-white dark:bg-gray-700 dark:border-gray-600 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-600"
          >
            <option value="day">День</option>
            <option value="week">Неделя</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 sm:gap-4 items-end">
        <div className="flex flex-col gap-2">
          <label className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Стиль линии:</label>
          <select
            value={lineStyle}
            onChange={(e) => onLineStyleChange(e.target.value as LineStyle)}
            className="px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md bg-white dark:bg-gray-700 dark:border-gray-600 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-600"
          >
            <option value="line">Линия</option>
            <option value="smooth">Плавная</option>
            <option value="area">Область</option>
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Зум:</label>
          <div className="flex gap-1.5 sm:gap-2">
            <button 
              onClick={onZoomOut} 
              className="px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors" 
              title="Уменьшить"
            >
              ➖
            </button>
            <button 
              onClick={onZoomIn} 
              className="px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors" 
              title="Увеличить"
            >
              ➕
            </button>
            <button 
              onClick={onResetZoom} 
              className="px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors" 
              title="Сбросить"
            >
              🔄
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 opacity-0">Тема</label>
          <button 
            onClick={onThemeToggle} 
            className="px-2 sm:px-3 py-1.5 sm:py-2 text-base sm:text-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors" 
            title="Переключить тему"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 opacity-0">Экспорт</label>
          <button 
            onClick={onExport} 
            className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            📥 Экспорт PNG
          </button>
        </div>
      </div>
    </div>
  );
}

