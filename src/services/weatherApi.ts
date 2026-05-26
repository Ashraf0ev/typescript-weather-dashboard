import {
  Location,
  type ForecastApiResponse,
  type GeocodingApiResponse,
  type WeatherForecastDay,
  type WeatherReport
} from "../types/weather";
import { describeWeatherCode } from "../utils/weatherCodes";
import { InputValidation } from "../utils/validation";

export interface WeatherApi {
  searchLocations(query: string): Promise<Location[]>;
  getWeather(location: Location): Promise<WeatherReport>;
}

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

export class WeatherApiClient implements WeatherApi {
  public async searchLocations(query: string): Promise<Location[]> {
    const city = InputValidation.requireVisibleText(query, "City search");
    const url = new URL(GEOCODING_URL);
    url.searchParams.set("name", city);
    url.searchParams.set("count", "6");
    url.searchParams.set("language", "en");
    url.searchParams.set("format", "json");

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Could not search locations. Please try again.");
    }

    const data = (await response.json()) as GeocodingApiResponse;

    return (data.results ?? []).map(
      (result) =>
        new Location(
          result.id,
          result.name,
          result.latitude,
          result.longitude,
          result.country ?? "",
          result.admin1 ?? ""
        )
    );
  }

  public async getWeather(location: Location): Promise<WeatherReport> {
    const url = new URL(FORECAST_URL);
    url.searchParams.set("latitude", String(location.latitude));
    url.searchParams.set("longitude", String(location.longitude));
    url.searchParams.set(
      "current",
      "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,cloud_cover"
    );
    url.searchParams.set("daily", "weather_code,temperature_2m_max,temperature_2m_min");
    url.searchParams.set("forecast_days", "4");
    url.searchParams.set("timezone", "auto");

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Could not load weather. Please try again.");
    }

    return this.toWeatherReport(location, (await response.json()) as ForecastApiResponse);
  }

  private toWeatherReport(location: Location, data: ForecastApiResponse): WeatherReport {
    const currentInfo = describeWeatherCode(data.current.weather_code);
    const forecast: WeatherForecastDay[] = data.daily.time.map((date, index) => {
      const info = describeWeatherCode(data.daily.weather_code[index] ?? -1);

      return {
        date,
        minTemperature: data.daily.temperature_2m_min[index] ?? 0,
        maxTemperature: data.daily.temperature_2m_max[index] ?? 0,
        condition: info.condition,
        description: info.description
      };
    });

    return {
      location,
      temperature: data.current.temperature_2m,
      humidity: data.current.relative_humidity_2m,
      clouds: data.current.cloud_cover,
      windSpeed: data.current.wind_speed_10m,
      condition: currentInfo.condition,
      description: currentInfo.description,
      forecast
    };
  }
}
