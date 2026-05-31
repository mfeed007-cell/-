import { useState } from "react";
import { motion } from "motion/react";
import { Clock, Calendar, Umbrella } from "lucide-react";
import { WeatherData } from "../types";
import WeatherIcon from "./WeatherIcon";

interface ForecastSectionProps {
  weather: WeatherData;
}

export default function ForecastSection({ weather }: ForecastSectionProps) {
  const [activeTab, setActiveTab] = useState<"hourly" | "daily">("hourly");

  return (
    <div className="flex flex-col gap-4 mt-6" id="forecast-section">
      {/* Forecast Navigation Tabs */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-2">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setActiveTab("hourly")}
            className={`flex items-center gap-1.5 pb-2 text-sm font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === "hourly"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-400 hover:text-gray-600"
            }`}
            id="tab-hourly-forecast"
          >
            <Clock size={16} />
            시간별 예보
          </button>
          
          <button
            onClick={() => setActiveTab("daily")}
            className={`flex items-center gap-1.5 pb-2 text-sm font-bold border-b-2 transition-all cursor-pointer ${
              activeTab === "daily"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-400 hover:text-gray-600"
            }`}
            id="tab-daily-forecast"
          >
            <Calendar size={16} />
            주간 예보
          </button>
        </div>

        <span className="text-xs text-gray-400 font-sans">
          {activeTab === "hourly" ? "다음 24시간 예보" : "7일간 전망"}
        </span>
      </div>

      {/* Forecast Content Area */}
      <div className="relative min-h-[140px]" id="forecast-content">
        {activeTab === "hourly" ? (
          /* Hour-by-Hour scrollable track */
          <motion.div
            key="hourly-panel"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex gap-3 overflow-x-auto pb-3 snap-x scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent"
          >
            {weather.hourly.map((hour, idx) => (
              <motion.div
                key={`${hour.time}-${idx}`}
                whileHover={{ y: -4 }}
                className="flex-none w-20 flex flex-col items-center justify-center p-3.5 bg-gray-50/50 hover:bg-blue-50/20 border border-gray-100/60 rounded-2xl snap-start transition-colors"
                id={`hourly-item-${idx}`}
              >
                <span className="text-xs text-gray-400 font-light font-sans mb-2">
                  {hour.time}
                </span>
                
                <div className="text-blue-500/80 mb-2.5">
                  <WeatherIcon name={hour.icon} size={20} />
                </div>
                
                <span className="text-sm font-bold text-gray-800">
                  {Math.round(hour.temp)}°
                </span>

                <span className="text-[10px] text-gray-400 mt-1.5 max-w-[70px] truncate text-center">
                  {hour.condition}
                </span>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          /* Day-by-Day structured table */
          <motion.div
            key="daily-panel"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex flex-col gap-2.5"
          >
            {weather.daily.map((day, idx) => {
              // Highlight "오늘"
              const isToday = day.date === "오늘";

              return (
                <div
                  key={`${day.date}-${idx}`}
                  className={`flex items-center justify-between p-3.5 border rounded-2xl transition-all ${
                    isToday
                      ? "bg-blue-50/30 border-blue-100 shadow-xs"
                      : "bg-white border-gray-100/80 hover:bg-gray-50/30"
                  }`}
                  id={`daily-item-${idx}`}
                >
                  {/* Date/Day label */}
                  <div className="w-24 text-sm font-semibold text-gray-800">
                    {day.date}
                    {isToday && (
                      <span className="ml-1.5 px-1 py-0.5 rounded-sm bg-blue-100 text-blue-700 font-semibold text-[10px]">
                        오늘
                      </span>
                    )}
                  </div>

                  {/* Icon & Rain probability */}
                  <div className="flex items-center gap-3 w-32 justify-start">
                    <span className="text-blue-500/80">
                      <WeatherIcon name={day.icon} size={20} />
                    </span>
                    <span className="text-xs text-gray-500 truncate">
                      {day.condition}
                    </span>
                    {day.precipitationProbability > 15 && (
                      <span className="flex items-center gap-0.5 text-[10px] text-blue-500 font-semibold font-sans bg-blue-50 px-1.5 py-0.5 rounded">
                        <Umbrella size={10} />
                        {day.precipitationProbability}%
                      </span>
                    )}
                  </div>

                  {/* Temperature slider bar representation */}
                  <div className="flex items-center justify-end gap-3.5 w-28 text-right">
                    <span className="text-xs text-gray-400 font-sans font-medium">
                      {Math.round(day.tempMin)}°
                    </span>
                    
                    {/* Temperature range indicator line */}
                    <div className="w-12 h-1.5 rounded-full bg-gray-100 overflow-hidden relative hidden sm:block">
                      <div 
                        className="h-full bg-linear-to-r from-blue-400 to-rose-400 rounded-full"
                        style={{ width: "80%", margin: "0 auto" }}
                      ></div>
                    </div>

                    <span className="text-xs text-gray-800 font-sans font-bold">
                      {Math.round(day.tempMax)}°
                    </span>
                  </div>
                </div>
              );
            })}
          </motion.div>
        )}
      </div>
    </div>
  );
}
