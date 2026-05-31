import React from "react";
import * as Icons from "lucide-react";

interface WeatherIconProps {
  name: string;
  className?: string;
  size?: number;
}

export default function WeatherIcon({ name, className = "", size = 24 }: WeatherIconProps) {
  // Safe mapping of weather icon string to Lucide React component
  const iconMap: Record<string, keyof typeof Icons> = {
    Sun: "Sun",
    Moon: "Moon",
    CloudSun: "CloudSun",
    CloudMoon: "CloudMoon",
    Cloud: "Cloud",
    Clouds: "Cloudy", // Cloud is good, or Cloudy
    CloudRain: "CloudRain",
    CloudDrizzle: "CloudDrizzle",
    CloudLightning: "CloudLightning",
    CloudSnow: "CloudSnow",
    Wind: "Wind",
    Sunrise: "Sunrise",
    Sunset: "Sunset",
  };

  const LucideIconName = iconMap[name] || "Sun";
  const IconComponent = Icons[LucideIconName] as React.ComponentType<any>;

  if (!IconComponent) {
    return <Icons.Sun className={className} size={size} />;
  }

  return <IconComponent className={className} size={size} />;
}
