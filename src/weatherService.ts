import { WeatherData, CitySuggestion, HourlyForecast, DailyForecast } from "./types";

// Base Mock Data for Cities when API key is not present
const MOCK_CITIES: Record<string, { country: string; temp: number; condition: string; description: string; humidity: number; windSpeed: number; pressure: number; uvIndex: number }> = {
  "서울": { country: "KR", temp: 22.5, condition: "맑음", description: "화창하고 맑은 하늘입니다.", humidity: 45, windSpeed: 2.1, pressure: 1015, uvIndex: 6 },
  "제주": { country: "KR", temp: 24.1, condition: "흐림", description: "구름 조각들이 조금 흩어져 있습니다.", humidity: 65, windSpeed: 4.5, pressure: 1012, uvIndex: 4 },
  "부산": { country: "KR", temp: 21.8, condition: "비", description: "약한 비가 내리고 소나기가 이어질 수 있습니다.", humidity: 82, windSpeed: 3.8, pressure: 1008, uvIndex: 2 },
  "도쿄": { country: "JP", temp: 20.3, condition: "구름많음", description: "전체적으로 구름이 잔뜩 낀 날씨입니다.", humidity: 55, windSpeed: 1.5, pressure: 1016, uvIndex: 5 },
  "뉴욕": { country: "US", temp: 18.2, condition: "맑음", description: "구름 한 점 없이 아주 맑고 상쾌합니다.", humidity: 38, windSpeed: 5.2, pressure: 1020, uvIndex: 7 },
  "런던": { country: "GB", temp: 14.5, condition: "이슬비", description: "부슬부슬 가랑비가 흩뿌리고 안개가 짙습니다.", humidity: 88, windSpeed: 4.1, pressure: 1005, uvIndex: 2 },
  "파리": { country: "FR", temp: 16.8, condition: "천둥번개", description: "돌풍을 동반한 강한 소나기와 천둥번개가 칩니다.", humidity: 74, windSpeed: 5.8, pressure: 1002, uvIndex: 1 },
  "시드니": { country: "AU", temp: 15.2, condition: "바람", description: "차가운 남풍이 강하게 불어 쌀쌀합니다.", humidity: 50, windSpeed: 7.5, pressure: 1011, uvIndex: 3 },
};

// Map condition string to icon name
export function mapConditionToIcon(condition: string, isNight = false): string {
  const cond = condition.toLowerCase();
  if (cond.includes("맑음") || cond.includes("clear") || cond.includes("sunny")) {
    return isNight ? "Moon" : "Sun";
  }
  if (cond.includes("이슬비") || cond.includes("drizzle") || cond.includes("mist") || cond.includes("안개") || cond.includes("fog")) {
    return "CloudDrizzle";
  }
  if (cond.includes("비") || cond.includes("rain") || cond.includes("shower")) {
    return "CloudRain";
  }
  if (cond.includes("천둥") || cond.includes("thunder") || cond.includes("storm")) {
    return "CloudLightning";
  }
  if (cond.includes("눈") || cond.includes("snow") || cond.includes("진눈깨비")) {
    return "CloudSnow";
  }
  if (cond.includes("구름많음") || cond.includes("broken clouds") || cond.includes("overcast") || cond.includes("구름 조금") || cond.includes("흐림") || cond.includes("clouds") || cond.includes("cloudy")) {
    return isNight ? "CloudMoon" : "CloudSun";
  }
  if (cond.includes("바람") || cond.includes("wind") || cond.includes("squall")) {
    return "Wind";
  }
  return isNight ? "Moon" : "Sun";
}

// Generate high fidelity hourly and daily forecasts for mock cities
export function generateMockWeatherData(city: string): WeatherData {
  const normCity = Object.keys(MOCK_CITIES).find(k => k === city || city.toLowerCase().includes(k.toLowerCase())) || "서울";
  const base = MOCK_CITIES[normCity];

  // Base temperatures and variation per hour
  const hourly: HourlyForecast[] = [];
  const currentHour = new Date().getHours();
  
  for (let i = 0; i < 24; i += 3) {
    const hour = (currentHour + i) % 24;
    const timeLabel = `${hour.toString().padStart(2, "0")}:00`;
    // temperature fluctuates by time of day (colder at night, warmer at 14:00)
    const hourFactor = -Math.cos(((hour - 4) * Math.PI) / 12); // -1 at 4am, 1 at 4pm
    const tempVar = base.temp + hourFactor * 4 + (Math.random() - 0.5);
    
    let cond = base.condition;
    if (i > 9 && Math.random() > 0.6) {
      // simulate changing weather
      const diffs = ["맑음", "구름조금", "흐림", "비"];
      cond = diffs[Math.floor(Math.random() * diffs.length)];
    }

    hourly.push({
      time: timeLabel,
      temp: Math.round(tempVar * 10) / 10,
      icon: mapConditionToIcon(cond, hour < 6 || hour > 19),
      condition: cond,
    });
  }

  // Generate 7-day forecast
  const daily: DailyForecast[] = [];
  const daysOfWeek = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
  const startDay = new Date().getDay();

  for (let i = 0; i < 7; i++) {
    const dayName = i === 0 ? "오늘" : daysOfWeek[(startDay + i) % 7];
    // general temp variation day by day
    const dayOffset = (Math.sin(i / 1.5) * 2) + (Math.random() - 0.5) * 1.5;
    const tempMin = Math.round((base.temp - 5 + dayOffset) * 10) / 10;
    const tempMax = Math.round((base.temp + 4 + dayOffset) * 10) / 10;
    
    let cond = base.condition;
    let rainProb = 10;
    if (base.condition === "비" || base.condition === "이슬비") {
      rainProb = i % 3 === 0 ? 80 : 30;
      cond = i % 3 === 0 ? "비" : "구름많음";
    } else if (base.condition === "천둥번개") {
      rainProb = i % 2 === 0 ? 90 : 20;
      cond = i % 2 === 0 ? "천둥번개" : "맑음";
    } else {
      rainProb = i % 4 === 0 ? 60 : 10;
      cond = i % 4 === 0 ? "흐림" : "맑음";
    }

    daily.push({
      date: dayName,
      tempMin,
      tempMax,
      icon: mapConditionToIcon(cond, false),
      condition: cond,
      precipitationProbability: rainProb,
    });
  }

  return {
    cityName: city,
    country: base.country,
    temp: base.temp,
    condition: base.condition,
    conditionDescription: base.description,
    icon: mapConditionToIcon(base.condition, currentHour < 6 || currentHour > 19),
    details: {
      humidity: base.humidity,
      windSpeed: base.windSpeed,
      windDirection: 180,
      pressure: base.pressure,
      visibility: 10,
      uvIndex: base.uvIndex,
      feelsLike: Math.round((base.temp - (100 - base.humidity) / 15) * 10) / 10,
      sunrise: "05:15",
      sunset: "19:42",
    },
    hourly,
    daily,
    isDemo: true,
  };
}

// Convert OpenWeatherMap Condition to Korean Name and Description
function translateWeatherCondition(text: string, id: number): { condition: string; description: string } {
  // Weather condition codes: https://openweathermap.org/weather-conditions
  if (id >= 200 && id < 300) {
    return { condition: "천둥번개", description: "천둥번개를 동반한 소나기 또는 거센 폭풍우가 내릴 수 있으니 유의하세요." };
  }
  if (id >= 300 && id < 400) {
    return { condition: "이슬비", description: "부슬부슬 가랑비가 약하게 내립니다. 가벼운 우산을 준비하세요." };
  }
  if (id >= 500 && id < 600) {
    if (id === 500 || id === 501) {
      return { condition: "약한 비", description: "주변을 시원하게 적셔주는 촉촉한 비가 가볍게 내립니다." };
    }
    return { condition: "비", description: "하늘 가득 비가 내립니다. 야외 활동 시 우산을 꼭 챙기세요." };
  }
  if (id >= 600 && id < 700) {
    return { condition: "눈", description: "하얗고 아름다운 눈이 흩날립니다. 빙판길 미끄럼 사고에 유의하세요." };
  }
  if (id >= 700 && id < 800) {
    if (id === 701 || id === 741) {
      return { condition: "안개", description: "안개가 자욱하여 시야가 좁아집니다. 출퇴근길 서행 운전하세요." };
    }
    return { condition: "황사/흐림", description: "바람을 따라 미세먼지나 황사, 또는 옅은 안개가 끼어 있습니다." };
  }
  if (id === 800) {
    return { condition: "맑음", description: "구름 한 점 없는 기분 존 햇살과 청명하고 푸른 하늘입니다." };
  }
  if (id === 801) {
    return { condition: "구름조금", description: "가벼운 뭉게구름이 조금 떠 있어 산책하기 아주 좋은 날씨입니다." };
  }
  if (id === 802 || id === 803 || id === 804) {
    return { condition: "흐림", description: "구름 장벽이 햇빛을 가려 전체적으로 하늘이 컴컴하고 흐립니다." };
  }
  
  return { condition: text, description: "현재 하늘에 날씨 변화가 일어나고 있습니다." };
}

// Helper function to query local suggestions
export function getLocalSuggestions(query: string): CitySuggestion[] {
  const allMockSuggestions: CitySuggestion[] = [
    { name: "서울", localNames: { ko: "서울" }, lat: 37.5665, lon: 126.9780, country: "KR", state: "서울특별시" },
    { name: "제주", localNames: { ko: "제주" }, lat: 33.4996, lon: 126.5312, country: "KR", state: "제주특별자치도" },
    { name: "부산", localNames: { ko: "부산" }, lat: 35.1796, lon: 129.0756, country: "KR", state: "부산광역시" },
    { name: "인천", localNames: { ko: "인천" }, lat: 37.4563, lon: 126.7052, country: "KR", state: "인천광역시" },
    { name: "대구", localNames: { ko: "대구" }, lat: 35.8714, lon: 128.6014, country: "KR" },
    { name: "광주", localNames: { ko: "광주" }, lat: 35.1595, lon: 126.8526, country: "KR" },
    { name: "대전", localNames: { ko: "대전" }, lat: 36.3504, lon: 127.3845, country: "KR" },
    { name: "울산", localNames: { ko: "울산" }, lat: 35.5384, lon: 129.3114, country: "KR" },
    { name: "도쿄", localNames: { ko: "도쿄", ja: "東京" }, lat: 35.6762, lon: 139.6503, country: "JP" },
    { name: "뉴욕", localNames: { ko: "뉴욕", en: "New York" }, lat: 40.7128, lon: -74.0060, country: "US", state: "NY" },
    { name: "런던", localNames: { ko: "런던", en: "London" }, lat: 51.5074, lon: -0.1278, country: "GB" },
    { name: "파리", localNames: { ko: "파리", fr: "Paris" }, lat: 48.8566, lon: 2.3522, country: "FR" },
    { name: "시드니", localNames: { ko: "시드니", en: "Sydney" }, lat: -33.8688, lon: 151.2093, country: "AU" },
  ];

  const q = query.toLowerCase().trim();
  if (!q) return [];
  return allMockSuggestions.filter(c => 
    c.name.toLowerCase().includes(q) || 
    c.country.toLowerCase().includes(q) || 
    (c.localNames && Object.values(c.localNames).some(val => val.toLowerCase().includes(q)))
  );
}

// Generate Geocoding and Weather search functions
export async function searchCities(query: string, apiKey: string): Promise<CitySuggestion[]> {
  const isKeyInvalid = !apiKey || apiKey.trim() === "" || apiKey === "MY_OPENWEATHER_API_KEY" || apiKey.includes("YOUR_") || apiKey.includes("KEY");
  if (isKeyInvalid || !query.trim()) {
    return getLocalSuggestions(query);
  }

  try {
    const url = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=8&appid=${apiKey}`;
    const res = await fetch(url);
    if (!res.ok) {
      console.warn("Geocoding fetch failed with response status:", res.status);
      return getLocalSuggestions(query);
    }
    const data = await res.json();
    return data.map((item: any) => ({
      name: item.name,
      localNames: item.local_names,
      lat: item.lat,
      lon: item.lon,
      country: item.country,
      state: item.state,
    }));
  } catch (error) {
    console.error("Geocoding fetch error, falling back to local list:", error);
    return getLocalSuggestions(query);
  }
}

// Fetch Full Weather Data for a given lat/lon
export async function fetchWeatherData(lat: number, lon: number, cityName: string, countryCode: string, apiKey: string): Promise<WeatherData> {
  const isKeyInvalid = !apiKey || apiKey.trim() === "" || apiKey === "MY_OPENWEATHER_API_KEY" || apiKey.includes("YOUR_") || apiKey.includes("KEY");
  if (isKeyInvalid) {
    return generateMockWeatherData(cityName);
  }

  try {
    // 1. Fetch Current Weather
    const currentUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}&lang=kr`;
    const currentRes = await fetch(currentUrl);
    if (!currentRes.ok) {
      console.warn("Current weather request failed or key is invalid. Status:", currentRes.status);
      const mockData = generateMockWeatherData(cityName);
      mockData.apiKeyError = true;
      return mockData;
    }
    const currentData = await currentRes.json();

    // 2. Fetch 5-Day / 3-Houly Forecast
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}&lang=kr`;
    const forecastRes = await fetch(forecastUrl);
    if (!forecastRes.ok) {
      console.warn("Forecast request failed or key is invalid. Status:", forecastRes.status);
      const mockData = generateMockWeatherData(cityName);
      mockData.apiKeyError = true;
      return mockData;
    }
    const forecastData = await forecastRes.json();

    // Transform Weather condition from main/id
    const primaryWeather = currentData.weather[0] || { main: "Clear", description: "맑음", id: 800, icon: "01d" };
    const { condition, description: conditionDesc } = translateWeatherCondition(primaryWeather.main, primaryWeather.id);

    // Compute feels like index, sunrise/sunset strings
    const formatTime = (timestamp: number) => {
      const date = new Date(timestamp * 1000);
      return date.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", hour12: false });
    };

    const sunriseStr = formatTime(currentData.sys.sunrise);
    const sunsetStr = formatTime(currentData.sys.sunset);

    // Filter and map Hourly Forecast: standard 24 hours (8 steps in 3-hourly forecast)
    const hourly: HourlyForecast[] = [];
    const list = forecastData.list || [];
    const maxHourlySteps = Math.min(list.length, 8); // 8 steps = 24 hours of forecast

    for (let i = 0; i < maxHourlySteps; i++) {
      const step = list[i];
      const date = new Date(step.dt * 1000);
      const hourStr = date.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", hour12: false });
      const stepWeather = step.weather[0] || { main: "Clear", id: 800 };
      const { condition: stepCond } = translateWeatherCondition(stepWeather.main, stepWeather.id);
      
      // Determine if night based on local time
      const hour = date.getHours();
      const isNight = hour < 6 || hour > 19;

      hourly.push({
        time: hourStr,
        temp: Math.round(step.main.temp * 10) / 10,
        icon: mapConditionToIcon(stepCond, isNight),
        condition: stepCond,
      });
    }

    // Map 5-Day Forecast: aggregate maximum and minimum per calendar day
    const dailyMap: Record<string, { temps: number[]; conditions: string[]; pops: number[]; dates: Date }> = {};
    const daysOfWeek = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
    
    list.forEach((step: any) => {
      const date = new Date(step.dt * 1000);
      const dayKey = date.toLocaleDateString("ko-KR");
      
      if (!dailyMap[dayKey]) {
        dailyMap[dayKey] = {
          temps: [],
          conditions: [],
          pops: [],
          dates: date
        };
      }
      dailyMap[dayKey].temps.push(step.main.temp);
      dailyMap[dayKey].conditions.push(step.weather[0]?.main || "Clear");
      dailyMap[dayKey].pops.push(step.pop || 0); // OpenWeather pop index is [0, 1]
    });

    const daily: DailyForecast[] = [];
    const todayStr = new Date().toLocaleDateString("ko-KR");

    Object.entries(dailyMap).slice(0, 7).forEach(([dayKey, dayData], index) => {
      const tempMin = Math.min(...dayData.temps);
      const tempMax = Math.max(...dayData.temps);
      
      // Most frequent condition
      const condCounts: Record<string, number> = {};
      let mostFreqRawCond = "Clear";
      let maxCount = 0;
      
      dayData.conditions.forEach(c => {
        condCounts[c] = (condCounts[c] || 0) + 1;
        if (condCounts[c] > maxCount) {
          maxCount = condCounts[c];
          mostFreqRawCond = c;
        }
      });

      // Find average or max precip probability
      const maxPop = Math.max(...dayData.pops);
      const rainProbabilityPercent = Math.round(maxPop * 100);

      // Translate
      // OWM weather codes: we can approximate id for translation from typical values or use raw translation.
      // Let's translate basic names
      let KoreanCond = "맑음";
      if (mostFreqRawCond.toLowerCase().includes("rain")) KoreanCond = "비";
      else if (mostFreqRawCond.toLowerCase().includes("cloud")) KoreanCond = "흐림";
      else if (mostFreqRawCond.toLowerCase().includes("clear")) KoreanCond = "맑음";
      else if (mostFreqRawCond.toLowerCase().includes("snow")) KoreanCond = "눈";
      else if (mostFreqRawCond.toLowerCase().includes("thunder")) KoreanCond = "천둥번개";
      else if (mostFreqRawCond.toLowerCase().includes("drizzle")) KoreanCond = "이슬비";

      const dayName = dayKey === todayStr ? "오늘" : daysOfWeek[dayData.dates.getDay()];

      daily.push({
        date: dayName,
        tempMin: Math.round(tempMin * 10) / 10,
        tempMax: Math.round(tempMax * 10) / 10,
        icon: mapConditionToIcon(KoreanCond, false),
        condition: KoreanCond,
        precipitationProbability: rainProbabilityPercent,
      });
    });

    return {
      cityName: cityName,
      country: countryCode || currentData.sys.country || "KR",
      temp: Math.round(currentData.main.temp * 10) / 10,
      condition: condition,
      conditionDescription: conditionDesc,
      icon: mapConditionToIcon(condition, currentData.weather[0]?.icon?.endsWith("n")),
      details: {
        humidity: currentData.main.humidity,
        windSpeed: currentData.wind.speed,
        windDirection: currentData.wind.deg || 0,
        pressure: currentData.main.pressure,
        visibility: Math.round((currentData.visibility || 10000) / 1000), // convert to km
        uvIndex: 5, // OpenWeatherMap free endpoint doesn't include UV index in basic calls, default to 5
        feelsLike: Math.round(currentData.main.feels_like * 10) / 10,
        sunrise: sunriseStr,
        sunset: sunsetStr,
      },
      hourly,
      daily,
    };

  } catch (error: any) {
    console.error("OpenWeather API Error (Fallback Catch):", error);
    const mock = generateMockWeatherData(cityName);
    mock.apiKeyError = true;
    return mock;
  }
}
