export type WeatherResponse = {
  name: string;
  weather: { description: string; icon: string }[];
  main: { temp: number; humidity: number };
  wind: { speed: number };
  sys: { country: string };
};

export type ForecastItem = {
  dt: number;
  main: { temp: number };
  weather: { description: string; icon: string }[];
  dt_txt: string;
};

export type ForecastResponse = {
  city: { name: string; country: string };
  list: ForecastItem[];
};
