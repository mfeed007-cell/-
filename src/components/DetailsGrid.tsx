import { Thermometer, Droplets, Wind, Gauge, Eye, Sun, Compass } from "lucide-react";
import { WeatherData } from "../types";

interface DetailsGridProps {
  weather: WeatherData;
}

export default function DetailsGrid({ weather }: DetailsGridProps) {
  const d = weather.details;

  // Convert Wind Direction degree to readable compass string
  const getWindDirectionString = (degree: number) => {
    const directions = ["북", "북동", "동", "남동", "남", "남서", "서", "북서"];
    const index = Math.round(((degree % 360) / 45)) % 8;
    return directions[index];
  };

  const getUvLevelText = (uv: number) => {
    if (uv <= 2) return { text: "낮음", color: "text-emerald-600 bg-emerald-50 border-emerald-100" };
    if (uv <= 5) return { text: "보통", color: "text-amber-600 bg-amber-50 border-amber-100" };
    if (uv <= 7) return { text: "높음", color: "text-orange-600 bg-orange-50 border-orange-100" };
    return { text: "매우 높음", color: "text-rose-600 bg-rose-50 border-rose-100" };
  };

  const uvInfo = getUvLevelText(d.uvIndex);

  const detailItems = [
    {
      id: "detail-feels-like",
      label: "체감 온도",
      value: `${Math.round(d.feelsLike)}°C`,
      icon: <Thermometer className="text-orange-500" size={18} />,
      description: "바람과 습도를 고려한 온도",
    },
    {
      id: "detail-humidity",
      label: "현재 습도",
      value: `${d.humidity}%`,
      icon: <Droplets className="text-blue-500" size={18} />,
      description: "공기 중의 수증기 비중",
    },
    {
      id: "detail-wind",
      label: "바람세기",
      value: `${d.windSpeed} m/s`,
      icon: <Wind className="text-teal-500" size={18} />,
      subValue: `${getWindDirectionString(d.windDirection)}풍`,
      description: "풍향 및 공기의 이동속도",
    },
    {
      id: "detail-uv",
      label: "자외선 지수",
      value: `${d.uvIndex}`,
      icon: <Sun className="text-amber-500" size={18} />,
      uvBadge: true,
      description: "외출 시 선크림을 권장합니다",
    },
    {
      id: "detail-pressure",
      label: "대기 기압",
      value: `${d.pressure} hPa`,
      icon: <Gauge className="text-violet-500" size={18} />,
      description: "해수면 기준 표준 정상 기압",
    },
    {
      id: "detail-visibility",
      label: "가시 거리",
      value: `${d.visibility} km`,
      icon: <Eye className="text-indigo-500" size={18} />,
      description: "수평선상 기상 시야계 거리",
    },
  ];

  return (
    <div className="mt-6" id="weather-details-section">
      <h3 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-1.5 border-b border-gray-100 pb-2">
        <Compass size={16} className="text-gray-400" />
        상세 기상 지표
      </h3>
      
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5">
        {detailItems.map((item) => (
          <div
            key={item.id}
            id={item.id}
            className="p-4 bg-white hover:bg-gray-50/50 border border-gray-100 rounded-2xl flex flex-col justify-between shadow-xs transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-gray-400">{item.label}</span>
              <div className="p-1.5 rounded-lg bg-gray-50">{item.icon}</div>
            </div>

            <div className="mt-2.5 flex items-baseline gap-1.5">
              <span className="text-lg font-bold text-gray-900 tracking-tight">{item.value}</span>
              {item.subValue && (
                <span className="text-xs text-gray-500 font-medium">{item.subValue}</span>
              )}
              {item.uvBadge && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold border ${uvInfo.color}`}>
                  {uvInfo.text}
                </span>
              )}
            </div>

            <p className="text-[10px] text-gray-400 mt-2 font-light font-sans truncate">
              {item.description}
            </p>
          </div>
        ))}
      </div>
      
      {/* Sun phase footer bar (Sunrise / Sunset) */}
      <div className="mt-4 p-4 bg-linear-to-r from-amber-500/5 to-rose-500/5 hover:from-amber-500/10 hover:to-rose-500/10 border border-amber-140/30 rounded-2xl flex items-center justify-between text-xs text-gray-600 transition-colors">
        <div className="flex items-center gap-2">
          <span className="text-amber-500 font-bold">☀️ 일출 시각</span>
          <span className="font-sans font-bold">{d.sunrise}</span>
        </div>
        <div className="w-16 h-[1px] border-t border-dashed border-gray-200 flex-1 mx-4 hidden sm:block"></div>
        <div className="flex items-center gap-2">
          <span className="text-rose-500 font-bold">🌙 일몰 시각</span>
          <span className="font-sans font-bold">{d.sunset}</span>
        </div>
      </div>
    </div>
  );
}
