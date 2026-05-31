import { useState, useEffect } from "react";
import { CloudSun, Key, Globe, Layout, Search, Sparkles, Smile, RefreshCw, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { WeatherData, CitySuggestion } from "./types";
import { fetchWeatherData } from "./weatherService";
import WeatherHeader from "./components/WeatherHeader";
import CurrentWeatherCard from "./components/CurrentWeatherCard";
import DetailsGrid from "./components/DetailsGrid";
import ForecastSection from "./components/ForecastSection";

// Classic default cities for fast quick-switching
const QUICK_CITIES: { name: string; lat: number; lon: number; country: string }[] = [
  { name: "서울", lat: 37.5665, lon: 126.9780, country: "KR" },
  { name: "제주", lat: 33.4996, lon: 126.5312, country: "KR" },
  { name: "부산", lat: 35.1796, lon: 129.0756, country: "KR" },
  { name: "도쿄", lat: 35.6762, lon: 139.6503, country: "JP" },
  { name: "뉴욕", lat: 40.7128, lon: -74.0060, country: "US" },
  { name: "런던", lat: 51.5074, lon: -0.1278, country: "GB" },
  { name: "파리", lat: 48.8566, lon: 2.3522, country: "FR" },
];

export default function App() {
  // Read OpenWeatherMap API key (VITE_ prefixed is safe to load directly on client side)
  const apiKey = (import.meta as any).env.VITE_OPENWEATHER_API_KEY || "";
  
  // Default to Seoul, KR
  const [currentCity, setCurrentCity] = useState<CitySuggestion>({
    name: "서울",
    localNames: { ko: "서울" },
    lat: 37.5665,
    lon: 126.9780,
    country: "KR",
  });

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Function to load weather
  const loadWeather = async (city: CitySuggestion) => {
    setIsLoading(true);
    setError(null);
    try {
      const displayName = city.localNames?.ko || city.name;
      const data = await fetchWeatherData(city.lat, city.lon, displayName, city.country, apiKey);
      setWeather(data);
    } catch (err: any) {
      setError(err.message || "날씨 정보를 불러오는 과정에서 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  // Trigger load on city or apiKey changes
  useEffect(() => {
    loadWeather(currentCity);
  }, [currentCity]);

  // Manual refresh logic
  const handleRefresh = () => {
    loadWeather(currentCity);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-gray-800 flex justify-center py-6 px-4 md:py-10 max-w-7xl mx-auto font-sans antialiased" id="weather-app-root">
      
      {/* Centered structured container */}
      <div className="w-full max-w-3xl flex flex-col gap-5">
        
        {/* Upper Brand Badge (Unbranded literal as recommended) */}
        <div className="flex items-center justify-between px-1.5" id="brand-badge-container">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-2 rounded-xl shadow-xs">
              <CloudSun size={18} />
            </div>
            <span className="font-bold tracking-tight text-[#d91959] font-sans text-sm md:text-base">
              Weather Widget App
            </span>
          </div>

          <div className="text-[11px] font-mono font-semibold text-gray-400 select-all tracking-wider bg-white px-2.5 py-1.5 rounded-lg border border-gray-150">
            TIME (UTC): 2026-05-31 06:06
          </div>
        </div>

        {/* Quick selection favorites row */}
        <div className="bg-white border border-gray-100 rounded-2xl p-3 shadow-xs" id="favorites-bar">
          <p className="text-[12px] uppercase font-bold text-[#281ab0] px-1 mb-2 tracking-wider flex items-center gap-1 font-['Georgia'] not-italic text-left border-[#1850b3]">
            <Sparkles size={10} className="text-amber-500" />
            주요 도시 빠른 선택
          </p>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {QUICK_CITIES.map((c) => {
              const isActive = 
                Math.abs(c.lat - currentCity.lat) < 0.01 && 
                Math.abs(c.lon - currentCity.lon) < 0.01;

              return (
                <button
                  key={`${c.lat}-${c.lon}`}
                  onClick={() => setCurrentCity({
                    name: c.name,
                    localNames: { ko: c.name },
                    lat: c.lat,
                    lon: c.lon,
                    country: c.country
                  })}
                  className={`flex-none px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-blue-600 text-white shadow-xs scale-[0.98]"
                      : "bg-gray-50 text-gray-500 hover:bg-gray-100 border border-gray-100/60"
                  }`}
                  id={`quick-city-${c.name}`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Search and Location Section */}
        <div className="bg-white border border-gray-100 rounded-3xl p-5 md:p-6 shadow-xs flex flex-col gap-4">
          
          <WeatherHeader
            apiKey={apiKey}
            onSelectCity={setCurrentCity}
            currentCityName={currentCity.localNames?.ko || currentCity.name}
            isDemo={!apiKey || (weather?.isDemo || false)}
            isLoading={isLoading}
            onRefresh={handleRefresh}
          />

          {/* Configuration Alert Banner when Key is Missing */}
          {!apiKey && (
            <div className="bg-amber-400/5 hover:bg-amber-400/10 border border-amber-100 rounded-2xl p-4 transition-colors flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between" id="api-missing-banner">
              <div className="flex gap-3 items-start">
                <div className="p-2 rounded-xl bg-amber-100 text-amber-700 shrink-0">
                  <Key size={18} />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-gray-800">
                    실시간 데이터를 사용하고 싶으신가요?
                  </span>
                  <span className="text-[11px] text-gray-400 leading-normal mt-0.5 font-sans">
                    현재 가상 날씨 환경(데모 데이타)으로 작동하고 있습니다. 사용자 환경 설정에 OpenWeatherMap API 키를 추가해주시면 실시간 기상 관측소의 데이터를 불러올 수 있게 됩니다.
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Configuration Alert Banner when Key is Invalid or Unauthorized */}
          {apiKey && weather?.apiKeyError && (
            <div className="bg-red-500/5 border border-red-100 rounded-2xl p-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between" id="api-invalid-banner">
              <div className="flex gap-3 items-start">
                <div className="p-2 rounded-xl bg-red-100/80 text-red-700 shrink-0">
                  <AlertTriangle size={18} />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-red-900">
                    등록된 OpenWeatherMap API 키 인증 오류
                  </span>
                  <span className="text-[11px] text-red-700/90 leading-normal mt-0.5 font-sans">
                    입력하신 API 키가 유효하지 않거나, 아직 OpenWeather 서비스상에서 임시 활성화되지 않은 상태입니다 (생성 후 활성화까지 최대 수 시간 동안 401 오류가 발생할 수 있습니다). 현재 정상 검색 및 조회를 제공하기 위해 <strong>데모 환경 시뮬레이션</strong>으로 임시 자동 전환되었습니다.
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Loader or Error indicator */}
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="loader"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-20 flex flex-col items-center justify-center gap-3.5"
                id="search-loader"
              >
                <RefreshCw className="animate-spin text-blue-500" size={36} />
                <p className="text-sm text-gray-400 font-medium font-sans">최신 날씨 상태 패치 중...</p>
              </motion.div>
            ) : error ? (
              <motion.div
                key="error-box"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-12 px-6 border border-rose-100 bg-rose-50/50 rounded-2xl flex flex-col items-center justify-center text-center gap-3"
                id="search-error-indicator"
              >
                <div className="p-3 bg-rose-100 text-rose-600 rounded-full">
                  <AlertTriangle size={24} />
                </div>
                <h4 className="text-sm font-bold text-rose-700">날씨 관측 오류</h4>
                <p className="text-xs text-rose-600/80 font-sans max-w-md leading-relaxed">
                  {error}
                </p>
                <button
                  onClick={handleRefresh}
                  className="px-4 py-2 mt-2 bg-rose-600 text-white rounded-lg text-xs font-semibold hover:bg-rose-700 transition"
                >
                  다시 시도하기
                </button>
              </motion.div>
            ) : weather ? (
              /* Core Content Area */
              <motion.div
                key="weather-content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col"
                id="weather-panel-group"
              >
                {/* Focal Weather Highlights */}
                <CurrentWeatherCard weather={weather} />

                {/* Grid of Atmospheric Indicators */}
                <DetailsGrid weather={weather} />

                {/* 24-Hourly Scroll Track and 7days Calendar Table */}
                <ForecastSection weather={weather} />
              </motion.div>
            ) : null}
          </AnimatePresence>

          {/* Footer details */}
          <footer className="mt-4 pt-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between text-[11px] text-gray-400 gap-2 font-sans" id="widget-footer">
            <p>© 2026 Weather App. All data retrieved via OpenWeatherMap framework.</p>
            <p>Made with high-fidelity, polished Tailwind and React design standards.</p>
          </footer>

        </div>

      </div>
    </div>
  );
}
