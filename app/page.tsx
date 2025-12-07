'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';


const cities = ['Calgary', 'Edmonton', 'Red Deer'];

interface WeatherData {
  weather?: { description?: string; icon?: string }[];
  main?: {
    temp?: number;
    feels_like?: number;
    temp_min?: number;
    temp_max?: number;
    humidity?: number;
    pressure?: number;
  };
  wind?: { speed?: number };
  visibility?: number;
  sys?: { sunrise?: number; sunset?: number };
}

export default function Home() {
  const [weatherData, setWeatherData] = useState<Record<string, WeatherData>>({});
  const [searchCity, setSearchCity] = useState('');
  const router = useRouter();

  const fetchWeather = async (city: string) => {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_OPENWEATHER_BASE}/weather?q=${city}&appid=${process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY}&units=metric`
    );
    const data = await res.json();
    setWeatherData((prev) => ({ ...prev, [city]: data }));
  };

  useEffect(() => {
    cities.forEach((city) => fetchWeather(city));
  }, []);

  const handleSearch = () => {
    const city = searchCity.trim();
    if (city) {
      router.push(`/city?name=${city}`);
      setSearchCity('');
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-black text-center mb-6">Weatherwise</h1>

      <div className="flex justify-center mb-10">
        <input
          type="text"
          value={searchCity}
          onChange={(e) => setSearchCity(e.target.value)}
          placeholder="Enter city (e.g., Calgary)"
          className="w-full max-w-md px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 shadow-sm text-black"
        />
        <button
          onClick={handleSearch}
          className="ml-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Search
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cities.map((city) => {
          const data = weatherData[city];
          const icon = data?.weather?.[0]?.icon;
          const sunrise = data?.sys?.sunrise ? new Date(data.sys.sunrise * 1000).toLocaleTimeString() : '';
          const sunset = data?.sys?.sunset ? new Date(data.sys.sunset * 1000).toLocaleTimeString() : '';
          return (
            <button
              key={city}
              onClick={() => router.push(`/city?name=${city}`)} 
              className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 flex flex-col items-center justify-between h-[36rem] space-y-6 hover:shadow-xl transition"
            >
              <h2 className="text-2xl font-bold text-black">{city}</h2>
              {data ? (
                <div className="flex flex-col items-center space-y-4">
                  {icon && (
                    <img
                      src={`${process.env.NEXT_PUBLIC_OPENWEATHER_ICON_BASE}/${icon}@2x.png`}
                      alt="Weather icon"
                      className="w-20 h-20"
                    />
                  )}
                  <p className="text-gray-700 capitalize">{data.weather?.[0]?.description}</p>
                  <p className="text-4xl font-bold">{Math.round(data.main?.temp ?? 0)}°C</p>
                  <div className="space-y-1 text-sm text-gray-600 text-center">
                    <p>Feels like: {Math.round(data.main?.feels_like ?? 0)}°C</p>
                    <p>Min: {Math.round(data.main?.temp_min ?? 0)}°C | Max: {Math.round(data.main?.temp_max ?? 0)}°C</p>
                    <p>Humidity: {data.main?.humidity ?? 0}%</p>
                    <p>Wind: {data.wind?.speed ?? 0} m/s</p>
                    <p>Pressure: {data.main?.pressure ?? 0} hPa</p>
                    <p>Visibility: {(data.visibility ?? 0) / 1000} km</p>
                    <p>Sunrise: {sunrise}</p>
                    <p>Sunset: {sunset}</p>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 mt-10">Loading...</p>
              )}
            </button>
          );
        })}
      </div>
    </main>
  );
}