import { useState, useEffect, useRef } from "react";
import { Search, MapPin, X, HelpCircle, Key, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { CitySuggestion } from "../types";
import { searchCities } from "../weatherService";

interface WeatherHeaderProps {
  apiKey: string;
  onSelectCity: (city: CitySuggestion) => void;
  currentCityName: string;
  isDemo: boolean;
  isLoading: boolean;
  onRefresh: () => void;
}

export default function WeatherHeader({
  apiKey,
  onSelectCity,
  currentCityName,
  isDemo,
  isLoading,
  onRefresh,
}: WeatherHeaderProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<CitySuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showConfigHelp, setShowConfigHelp] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsSearching(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Soft search autocomplete handler
  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      const results = await searchCities(query, apiKey);
      setSuggestions(results);
    }, 250);

    return () => clearTimeout(delayDebounce);
  }, [query, apiKey]);

  const handleSelect = (city: CitySuggestion) => {
    const displayName = city.localNames?.ko || city.name;
    onSelectCity(city);
    setQuery("");
    setSuggestions([]);
    setIsSearching(false);
  };

  return (
    <header className="w-full flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6" id="app-header">
      {/* City Title and Source Info */}
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <MapPin className="text-blue-500 w-5 h-5 animate-pulse" />
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight dark:text-white">
            {currentCityName}
          </h1>
          
          <button
            onClick={onRefresh}
            disabled={isLoading}
            className={`p-1.5 rounded-full hover:bg-gray-100 transition-colors ${
              isLoading ? "animate-spin text-blue-500" : "text-gray-400 hover:text-gray-600"
            }`}
            title="날씨 갱신하기"
            id="btn-refresh"
          >
            <RefreshCw size={16} />
          </button>
        </div>
        
        <p className="text-xs text-gray-400 mt-1 flex items-center gap-1.5 font-sans">
          {isDemo ? (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-600 font-medium border border-amber-100">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
              데모 모드 (데모 데이터를 사용하는 중)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-600 font-medium border border-emerald-100">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              실시간 데이터 연결됨
            </span>
          )}
          
          <button
            onClick={() => setShowConfigHelp(!showConfigHelp)}
            className="text-gray-400 hover:text-gray-600 focus:outline-none ml-1 transition-colors"
            title="API 키 도움말"
          >
            <HelpCircle size={14} />
          </button>
        </p>
      </div>

      {/* Dynamic Search & API Key Help */}
      <div className="relative flex-1 max-w-md w-full" ref={dropdownRef}>
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-gray-200 bg-white shadow-xs text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-sans"
            placeholder="도시 이름 검색 (예: 서울, New York, 제주...)"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsSearching(true);
            }}
            onFocus={() => setIsSearching(true)}
            id="city-search-input"
          />
          {query && (
            <button
              onClick={() => {
                setQuery("");
                setSuggestions([]);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              id="clear-search-btn"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Search Results Dropdown */}
        <AnimatePresence>
          {isSearching && suggestions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute z-50 left-0 right-0 mt-2 bg-white rounded-xl border border-gray-100 shadow-xl overflow-hidden max-h-72 overflow-y-auto"
              id="search-suggestions"
            >
              <div className="p-1.5">
                {suggestions.map((city, idx) => {
                  const koreanName = city.localNames?.ko || city.name;
                  const originalName = city.name !== koreanName ? city.name : "";
                  const subtext = [originalName, city.state, city.country].filter(Boolean).join(", ");

                  return (
                    <button
                      key={`${city.lat}-${city.lon}-${idx}`}
                      onClick={() => handleSelect(city)}
                      className="w-full text-left px-3 py-2.5 hover:bg-blue-50/50 rounded-lg flex items-center justify-between transition-colors group"
                      id={`suggestion-item-${idx}`}
                    >
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                          {koreanName}
                        </span>
                        {subtext && (
                          <span className="text-xs text-gray-400 font-sans">
                            {subtext}
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded-md font-sans">
                        {city.country}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {isSearching && query.trim() && suggestions.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute z-50 left-0 right-0 mt-2 bg-white rounded-xl border border-gray-100 shadow-xl p-4 text-center text-sm text-gray-500"
              id="search-no-results"
            >
              검색 결과가 없습니다.
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Help Modal Popup for API Key */}
      <AnimatePresence>
        {showConfigHelp && (
          <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl relative"
            >
              <button
                onClick={() => setShowConfigHelp(false)}
                className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={20} />
              </button>

              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
                  <Key size={22} />
                </div>
                <h3 className="text-lg font-bold text-gray-900">
                  날씨 API 키 등록 방법
                </h3>
              </div>

              <div className="space-y-3.5 text-sm text-gray-600 leading-relaxed font-sans">
                <p>
                  이 날씨 앱은 <strong>OpenWeatherMap</strong> 실시간 날씨 데이터 및 Geocoding API를 완벽 호환합니다.
                </p>
                <div className="bg-gray-50 rounded-xl p-4.5 border border-gray-100 text-xs text-gray-500 space-y-2">
                  <p className="font-semibold text-gray-700">📌 환경 변수 이름:</p>
                  <code className="block bg-white border p-2 rounded-md font-mono text-blue-600 select-all">
                    VITE_OPENWEATHER_API_KEY
                  </code>
                  <p className="pt-1.5">
                    1. <a href="https://openweathermap.org" target="_blank" rel="noreferrer" className="text-blue-500 underline font-medium">OpenWeatherMap</a> 회원가입 후 무료 API 키를 발급받으세요.
                  </p>
                  <p>
                    2. AI Studio의 화면 우측 <strong>Secrets</strong>(또는 설정 환경변수) 탭에서 위 변수 이름으로 API Key 값을 등록해 적용하면 즉시 실시간 데이터 기반으로 작동합니다.
                  </p>
                </div>
                <p className="text-xs text-gray-400">
                  💡 API 키가 아직 없다면 데모 모드로 자유롭게 서울, 제주, 부산, 뉴욕 등의 날씨 가상 예보 시뮬레이션을 즐길 수 있습니다.
                </p>
              </div>

              <div className="mt-5 text-right">
                <button
                  onClick={() => setShowConfigHelp(false)}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 active:scale-[0.98] transition-all"
                >
                  확인했습니다
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
