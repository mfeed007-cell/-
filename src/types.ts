export interface WeatherDetails {
  humidity: number; // %
  windSpeed: number; // m/s or km/h
  windDirection: number; // degrees
  pressure: number; // hPa
  visibility: number; // km or meters
  uvIndex: number;
  feelsLike: number; // °C
  sunrise: string; // "HH:MM"
  sunset: string; // "HH:MM"
}

export interface HourlyForecast {
  time: string; // "09:00"
  temp: number; // °C
  icon: string; // weather code or name (e.g. "01d", "clear", etc.)
  condition: string; // "Clear", "Rainy" etc.
}

export interface DailyForecast {
  date: string; // "2026-05-31" or "Sunday"
  tempMin: number; // °C
  tempMax: number; // °C
  icon: string;
  condition: string;
  precipitationProbability: number; // %
}

export interface WeatherData {
  cityName: string;
  country: string;
  temp: number; // °C
  condition: string; // "Sunny", "Cloudy", "Rainy", "Snowy", "Thunderstorm", "Drizzle", "Mist" (translated matching Korean too)
  conditionDescription: string; // Short text
  icon: string;
  details: WeatherDetails;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  isDemo?: boolean;
  apiKeyError?: boolean;
}

export interface CitySuggestion {
  name: string;
  localNames?: Record<string, string>;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}
