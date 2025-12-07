'use client';
import type { ForecastResponse, ForecastItem } from '../Types/weather';

function pickDaily(list: ForecastItem[]) {
  const byDate = new Map<string, ForecastItem>();
  for (const item of list) {
    const date = item.dt_txt.split(' ')[0];
    if (item.dt_txt.includes('12:00:00') || !byDate.has(date)) {
      byDate.set(date, item);
    }
  }
  return Array.from(byDate.entries())
    .slice(0, 5)
    .map(([, v]) => v);
}

export default function Forecast({ data }: { data: ForecastResponse }) {
  const days = pickDaily(data.list);

  return (
    <div className="mt-4 grid grid-cols-2 md:grid-cols-5 gap-3">
      {days.map((d) => {
        const date = new Date(d.dt * 1000).toLocaleDateString();
        const iconUrl = `${process.env.NEXT_PUBLIC_OPENWEATHER_ICON_BASE}/${d.weather[0].icon}@2x.png`;
        return (
          <div key={d.dt} className="rounded border p-3 bg-white dark:bg-gray-900">
            <div className="flex items-center gap-2">
              <img src={iconUrl} alt={d.weather[0].description} className="h-10 w-10" />
              <div>
                <div className="text-sm font-medium">{date}</div>
                <div className="text-xs capitalize">{d.weather[0].description}</div>
              </div>
            </div>
            <div className="mt-2 text-sm"><span className="font-medium">Temp:</span> {Math.round(d.main.temp)}°C</div>
          </div>
        );
      })}
    </div>
  );
}
