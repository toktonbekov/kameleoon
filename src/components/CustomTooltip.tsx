
interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
  }>;
  label?: string;
  theme: 'light' | 'dark';
}

export default function CustomTooltip({
  active,
  payload,
  label,
  theme,
}: CustomTooltipProps) {
  if (!active || !payload || !payload.length) {
    return null;
  }

  const sortedPayload = [...payload].sort((a, b) => (b.value || 0) - (a.value || 0));

  return (
    <div className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-3 min-w-[200px] ${
      theme === 'dark' ? 'dark' : ''
    }`}>
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-200 dark:border-gray-700">
        <span className="text-lg">📅</span>
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
      </div>
      <div className="space-y-2 max-h-[300px] overflow-y-auto">
        {sortedPayload.map((item, index) => {
          const isTop = index === 0;
          return (
            <div 
              key={item.name} 
              className="flex items-center justify-between gap-3 py-1"
            >
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm text-gray-700 dark:text-gray-300 truncate">{item.name}</span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {isTop && <span className="text-sm">🏆</span>}
                <span className="text-sm font-semibold text-gray-900 dark:text-white">
                  {typeof item.value === 'number' ? item.value.toFixed(2) : '0.00'}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

