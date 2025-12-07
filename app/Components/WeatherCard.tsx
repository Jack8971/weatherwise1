'use client';
import type { WeatherResponse } from '../Types/weather';

type Props = { data: WeatherResponse };

export default function WeatherCard({ data }: Props) {
  const icon = data.weather?.[0]?.icon;
  const desc = data.weather?.[0]?.description;
  const iconUrl = icon ? `${process.env.NEXT_PUBLIC_OPENWEATHER_ICON_BASE}/${icon}@2x.png` : null;

  return (
    <div className="rounded border p-4 shadow-sm bg-white dark:bg-gray-900">
      <div className="flex items-center gap-3">
        {iconUrl && <img src={iconUrl} alt={desc} className="h-12 w-12" />}
        <div>
          <h2 className="text-lg font-semibold">
            {data.name}, {data.sys.country}
          </h2>
          <p className="text-sm capitalize">{desc}</p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-3 text-sm">
        <div><span className="font-medium">Temp:</span> {Math.round(data.main.temp)}°C</div>
        <div><span className="font-medium">Humidity:</span> {data.main.humidity}%</div>
        <div><span className="font-medium">Wind:</span> {data.wind.speed} m/s</div>
      </div>
    </div>
  );
}
