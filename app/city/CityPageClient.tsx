'use client';




import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

interface WeatherData {
  name?: string;
  weather?: { description?: string; icon?: string; id?: number }[];
  main?: {
    temp?: number;
    feels_like?: number;
    temp_min?: number;
    temp_max?: number;
    humidity?: number;
    pressure?: number;
  };
  wind?: { speed?: number; deg?: number; gust?: number };
  visibility?: number;
  sys?: { sunrise?: number; sunset?: number; country?: string };
  coord?: { lon?: number; lat?: number };
  clouds?: { all?: number };
  timezone?: number;
  dt?: number;
}

export default function CityPageClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const city = searchParams.get('name') ?? '';
  const [data, setData] = useState<WeatherData | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [forecast, setForecast] = useState<any[]>([]);
  const [filter, setFilter] = useState<'day' | 'three' | 'week'>('day');

  // Current weather
  useEffect(() => {
    if (!city) return;
    fetch(
      `${process.env.NEXT_PUBLIC_OPENWEATHER_BASE}/weather?q=${city}&appid=${process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY}&units=metric`
    )
      .then((res) => res.json())
      .then((json) => setData(json));
  }, [city]);

  // Forecast (5-day / 3-hour blocks)
  useEffect(() => {
    if (!city) return;
    fetch(
      `${process.env.NEXT_PUBLIC_OPENWEATHER_BASE}/forecast?q=${city}&appid=${process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY}&units=metric`
    )
      .then((res) => res.json())
      .then((json) => setForecast(json.list || []));
  }, [city]);

  if (!city) return <p className="text-black">No city provided.</p>;
  if (!data) return <p className="text-black">Loading weather for {city}…</p>;

  // Filter forecast
function getFilteredForecast() {
  // Group forecast entries by calendar date
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const grouped: Record<string, any[]> = {};
  forecast.forEach((entry) => {
    if (!entry.dt) return;
    const date = new Date(entry.dt * 1000).toLocaleDateString();
    if (!grouped[date]) grouped[date] = [];
    grouped[date].push(entry);
  });

  // Sort dates chronologically
  const sortedDates = Object.keys(grouped).sort(
    (a, b) => new Date(a).getTime() - new Date(b).getTime()
  );

  if (filter === 'day') {
    const today = sortedDates[0];
    return grouped[today] ?? [];
  } else if (filter === 'three') {
    return sortedDates.slice(0, 3).flatMap((date) => grouped[date]);
  } else if (filter === 'week') {
    return sortedDates.slice(0, 7).map((date) => {
      const entries = grouped[date];
      const temps = entries.map((e) => e.main?.temp ?? 0);
      const rain = entries.reduce((sum, e) => sum + (e.rain?.['3h'] ?? 0), 0);
      const snow = entries.reduce((sum, e) => sum + (e.snow?.['3h'] ?? 0), 0);
      return {
        date,
        rain,
        snow,
        avgTemp: temps.length
          ? Math.round(temps.reduce((a, b) => a + b, 0) / temps.length)
          : 0,
      };
    });
  }

  return [];
}

  const icon = data.weather?.[0]?.icon;

  return (
    <main className="max-w-6xl mx-auto px-4 py-8 bg-white min-h-screen">
      <h1 className="text-4xl font-bold text-black text-center mb-6">Weatherwise</h1>

      {/* Current weather card */}
      <div className="bg-white rounded-xl shadow-lg p-10 border border-gray-200 flex flex-col items-center space-y-8 max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-black">
          {data.name}, {data.sys?.country}
        </h2>
        {icon && (
          <img
            src={`${process.env.NEXT_PUBLIC_OPENWEATHER_ICON_BASE}/${icon}@2x.png`}
            alt={`Weather icon showing ${data.weather?.[0]?.description}`}
            className="w-28 h-28"
          />
        )}
        <p className="text-gray-700 capitalize text-lg">{data.weather?.[0]?.description}</p>
        <p className="text-6xl font-bold">{Math.round(data.main?.temp ?? 0)}°C</p>

        {/* Back Button */}
        <button
          onClick={() => router.push('/')}
          className="mt-8 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Back to Home
        </button>
      </div>

      {/* Forecast timeline */}
      <div className="max-w-5xl mx-auto mt-10">
        <h3 className="text-2xl font-bold text-black mb-4">Precipitation Timeline</h3>

        {/* Filter buttons */}
        <div className="flex space-x-4 mb-6">
          <button
            onClick={() => setFilter('day')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg"
          >
            1 Day
          </button>
          <button
            onClick={() => setFilter('three')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg"
          >
            3 Days
          </button>
          <button
            onClick={() => setFilter('week')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg"
          >
            7 Days
          </button>
        </div>

        {/* Timeline grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-700">
          {filter === 'week'
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            ? getFilteredForecast().map((day: any, idx: number) => (
                <div key={idx} className="bg-gray-100 rounded-lg p-3 text-center">
                  <p className="font-semibold">{day.date}</p>
                  <p>Total Rain: {day.rain} mm</p>
                  <p>Total Snow: {day.snow} mm</p>
                  <p>Avg Temp: {day.avgTemp}°C</p>
                </div>
              ))
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            : getFilteredForecast().map((entry: any, idx: number) => (
                <div key={idx} className="bg-gray-100 rounded-lg p-3 text-center">
                  <p className="font-semibold">
                    {entry.dt ? new Date(entry.dt * 1000).toLocaleString() : 'Unknown time'}
                  </p>
                  <p>Rain: {entry.rain?.['3h'] ?? 0} mm</p>
                  <p>Snow: {entry.snow?.['3h'] ?? 0} mm</p>
                  <p>Temp: {Math.round(entry.main?.temp ?? 0)}°C</p>
                </div>
              ))}
        </div>
      </div>
    </main>
  );
}

