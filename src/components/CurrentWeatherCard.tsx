import { motion } from "motion/react";
import { ArrowUp, ArrowDown, Thermometer } from "lucide-react";
import { WeatherData } from "../types";
import WeatherIcon from "./WeatherIcon";

interface CurrentWeatherCardProps {
  weather: WeatherData;
}

export default function CurrentWeatherCard({ weather }: CurrentWeatherCardProps) {
  const currentHour = new Date().getHours();
  const isNight = currentHour < 6 || currentHour > 19;

  // Find today's daily forecast to display Min/Max
  const todayForecast = weather.daily.find(d => d.date === "오늘") || weather.daily[0];
  const tMin = todayForecast ? todayForecast.tempMin : Math.round(weather.temp - 4);
  const tMax = todayForecast ? todayForecast.tempMax : Math.round(weather.temp + 4);

  // Dynamic Theme Styling based on weather condition
  const getThemeStyles = (condition: string) => {
    switch (condition) {
      case "맑음":
        return {
          bgGrad: isNight 
            ? "from-slate-900 to-indigo-950 text-white" 
            : "from-amber-400/10 via-amber-200/5 to-white text-gray-900 border-amber-100",
          accentColor: "text-amber-500",
          iconBg: "bg-amber-100/50",
          tempColor: "text-gray-900",
        };
      case "비":
      case "약한 비":
      case "이슬비":
        return {
          bgGrad: "from-blue-600/10 via-teal-500/5 to-white text-gray-900 border-blue-100",
          accentColor: "text-blue-500",
          iconBg: "bg-blue-100/50",
          tempColor: "text-gray-900",
        };
      case "천둥번개":
        return {
          bgGrad: "from-purple-900/10 via-slate-800/10 to-white text-gray-900 border-purple-100",
          accentColor: "text-purple-600",
          iconBg: "bg-purple-100/50",
          tempColor: "text-gray-900",
        };
      case "흐림":
      case "구름많음":
      case "구름조금":
        return {
          bgGrad: "from-slate-400/10 via-slate-300/5 to-white text-gray-900 border-slate-200",
          accentColor: "text-slate-600",
          iconBg: "bg-slate-100",
          tempColor: "text-gray-900",
        };
      case "눈":
        return {
          bgGrad: "from-sky-305/10 via-blue-50/5 to-white text-gray-900 border-sky-100",
          accentColor: "text-sky-500",
          iconBg: "bg-sky-50 dark:bg-sky-950/20",
          tempColor: "text-gray-900",
        };
      default:
        return {
          bgGrad: "from-blue-500/5 to-white text-gray-900 border-gray-100",
          accentColor: "text-blue-500",
          iconBg: "bg-blue-50",
          tempColor: "text-gray-900",
        };
    }
  };

  const theme = getThemeStyles(weather.condition);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className={`relative overflow-hidden rounded-3xl border p-6 md:p-8 bg-linear-to-b ${theme.bgGrad} shadow-xs`}
      id="current-weather-card"
    >
      {/* Decorative ambient background blur */}
      <div className="absolute right-0 top-0 w-48 h-48 rounded-full bg-blue-400/10 blur-3xl -z-10"></div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        
        {/* Temp and Main Info */}
        <div className="flex flex-col gap-1 z-10">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gray-400">
            <Thermometer size={14} className={theme.accentColor} />
            현재 날씨
          </div>
          
          <div className="flex items-baseline gap-1 mt-2">
            <span className={`text-6xl md:text-7xl font-sans font-extrabold tracking-tighter ${theme.tempColor}`}>
              {Math.round(weather.temp)}
            </span>
            <span className="text-3xl md:text-4xl font-light text-gray-400">°C</span>
          </div>

          <div className="flex items-center gap-2.5 mt-2">
            <span className="text-lg font-bold text-gray-800">
              {weather.condition}
            </span>
            <span className="text-xs text-gray-300">|</span>
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span className="flex items-center gap-0.5">
                <ArrowDown size={12} className="text-blue-500" />
                {Math.round(tMin)}°
              </span>
              <span className="flex items-center gap-0.5">
                <ArrowUp size={12} className="text-rose-500" />
                {Math.round(tMax)}°
              </span>
            </div>
          </div>

          <p className="text-sm text-gray-500 leading-relaxed max-w-sm mt-3.5 font-sans">
            {weather.conditionDescription}
          </p>
        </div>

        {/* Big Animated Icon */}
        <div className="flex flex-col items-center justify-center self-center md:self-auto">
          <motion.div
            animate={{
              y: [0, -8, 0],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className={`w-32 h-32 md:w-36 md:h-36 rounded-full flex items-center justify-center ${theme.iconBg} ${theme.accentColor} transition-all shadow-inner`}
          >
            <WeatherIcon name={weather.icon} size={70} className="stroke-[1.6]" />
          </motion.div>
        </div>

      </div>
    </motion.div>
  );
}
