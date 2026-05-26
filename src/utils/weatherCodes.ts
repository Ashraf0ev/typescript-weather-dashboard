import { WeatherCondition } from "../types/weather";

export interface WeatherCodeInfo {
  condition: WeatherCondition;
  description: string;
}

export function describeWeatherCode(code: number): WeatherCodeInfo {
  if (code === 0) {
    return { condition: WeatherCondition.Clear, description: "Clear sky" };
  }

  if ([1, 2].includes(code)) {
    return { condition: WeatherCondition.Clear, description: "Mainly clear" };
  }

  if (code === 3) {
    return { condition: WeatherCondition.Cloudy, description: "Cloudy" };
  }

  if ([45, 48].includes(code)) {
    return { condition: WeatherCondition.Foggy, description: "Foggy" };
  }

  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return { condition: WeatherCondition.Rainy, description: "Rainy" };
  }

  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return { condition: WeatherCondition.Snowy, description: "Snowy" };
  }

  if ([95, 96, 99].includes(code)) {
    return { condition: WeatherCondition.Stormy, description: "Thunderstorm" };
  }

  return { condition: WeatherCondition.Unknown, description: "Unknown conditions" };
}

export function getConditionIcon(condition: WeatherCondition): string {
  const icons: Record<WeatherCondition, string> = {
    [WeatherCondition.Clear]: "☀",
    [WeatherCondition.Cloudy]: "☁",
    [WeatherCondition.Rainy]: "☂",
    [WeatherCondition.Snowy]: "❄",
    [WeatherCondition.Stormy]: "⚡",
    [WeatherCondition.Foggy]: "≋",
    [WeatherCondition.Unknown]: "◌"
  };

  return icons[condition];
}
