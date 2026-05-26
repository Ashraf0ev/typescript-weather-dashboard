export enum WeatherCondition {
  Clear = "clear",
  Cloudy = "cloudy",
  Rainy = "rainy",
  Snowy = "snowy",
  Stormy = "stormy",
  Foggy = "foggy",
  Unknown = "unknown"
}

export enum NotificationCondition {
  TemperatureAbove = "temperature_above",
  TemperatureBelow = "temperature_below",
  WeatherCondition = "weather_condition"
}

export interface GeocodingApiResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
  timezone?: string;
}

export interface GeocodingApiResponse {
  results?: GeocodingApiResult[];
}

export interface ForecastApiResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    weather_code: number;
    wind_speed_10m: number;
    cloud_cover: number;
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
}

export interface WeatherForecastDay {
  date: string;
  minTemperature: number;
  maxTemperature: number;
  condition: WeatherCondition;
  description: string;
}

export interface WeatherReport {
  location: Location;
  temperature: number;
  humidity: number;
  clouds: number;
  windSpeed: number;
  condition: WeatherCondition;
  description: string;
  forecast: WeatherForecastDay[];
}

export interface NotificationDraft {
  locationId: number;
  condition: NotificationCondition;
  threshold?: number;
  weatherCondition?: WeatherCondition;
}

export interface NotificationMatch {
  notification: WeatherNotification;
  message: string;
}

export class Location {
  public constructor(
    public readonly id: number,
    public readonly name: string,
    public readonly latitude: number,
    public readonly longitude: number,
    public readonly country: string,
    public readonly adminArea: string
  ) {}

  public get label(): string {
    return [this.name, this.adminArea, this.country].filter(Boolean).join(", ");
  }
}

export class WeatherNotification {
  public constructor(
    public readonly id: number,
    public readonly locationId: number,
    public readonly condition: NotificationCondition,
    public readonly threshold?: number,
    public readonly weatherCondition?: WeatherCondition
  ) {}
}
