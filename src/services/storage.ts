import {
  Location,
  NotificationCondition,
  WeatherCondition,
  WeatherNotification
} from "../types/weather";

export interface StorageState {
  favorites: Location[];
  notifications: WeatherNotification[];
}

const FAVORITES_KEY = "weather-dashboard:favorites";
const NOTIFICATIONS_KEY = "weather-dashboard:notifications";

export class AppStorage {
  public constructor(private readonly storage: Storage) {}

  public loadFavorites(): Location[] {
    return parseLocations(this.storage.getItem(FAVORITES_KEY));
  }

  public saveFavorites(locations: Location[]): void {
    this.storage.setItem(FAVORITES_KEY, JSON.stringify(locations));
  }

  public loadNotifications(): WeatherNotification[] {
    return parseNotifications(this.storage.getItem(NOTIFICATIONS_KEY));
  }

  public saveNotifications(notifications: WeatherNotification[]): void {
    this.storage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
  }
}

export function parseLocations(rawValue: string | null): Location[] {
  if (!rawValue) {
    return [];
  }

  try {
    const parsedValue: unknown = JSON.parse(rawValue);

    if (!Array.isArray(parsedValue)) {
      return [];
    }

    return parsedValue.filter(isStoredLocation).map(
      (item) =>
        new Location(item.id, item.name, item.latitude, item.longitude, item.country, item.adminArea)
    );
  } catch (error) {
    console.warn("Favorite locations could not be parsed.", error);
    return [];
  }
}

export function parseNotifications(rawValue: string | null): WeatherNotification[] {
  if (!rawValue) {
    return [];
  }

  try {
    const parsedValue: unknown = JSON.parse(rawValue);

    if (!Array.isArray(parsedValue)) {
      return [];
    }

    return parsedValue.filter(isStoredNotification).map(
      (item) =>
        new WeatherNotification(
          item.id,
          item.locationId,
          item.condition,
          item.threshold,
          item.weatherCondition
        )
    );
  } catch (error) {
    console.warn("Notifications could not be parsed.", error);
    return [];
  }
}

interface StoredLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  adminArea: string;
}

interface StoredNotification {
  id: number;
  locationId: number;
  condition: NotificationCondition;
  threshold?: number;
  weatherCondition?: WeatherCondition;
}

function isStoredLocation(value: unknown): value is StoredLocation {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;

  return (
    typeof record.id === "number" &&
    typeof record.name === "string" &&
    typeof record.latitude === "number" &&
    typeof record.longitude === "number" &&
    typeof record.country === "string" &&
    typeof record.adminArea === "string"
  );
}

function isStoredNotification(value: unknown): value is StoredNotification {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;

  return (
    typeof record.id === "number" &&
    typeof record.locationId === "number" &&
    Object.values(NotificationCondition).includes(record.condition as NotificationCondition) &&
    (record.threshold === undefined || typeof record.threshold === "number") &&
    (record.weatherCondition === undefined ||
      Object.values(WeatherCondition).includes(record.weatherCondition as WeatherCondition))
  );
}
