import { describe, expect, it, vi } from "vitest";
import { AppStorage, parseLocations, parseNotifications } from "../services/storage";
import { Location, NotificationCondition, WeatherCondition, WeatherNotification } from "../types/weather";

const location = new Location(1, "Tashkent", 41.3, 69.2, "Uzbekistan", "Tashkent");
const notification = new WeatherNotification(
  1,
  1,
  NotificationCondition.WeatherCondition,
  undefined,
  WeatherCondition.Rainy
);

describe("storage", () => {
  it("parses locations and filters invalid data", () => {
    const result = parseLocations(JSON.stringify([location, { id: "bad" }]));

    expect(result).toHaveLength(1);
    expect(result[0]).toBeInstanceOf(Location);
    expect(result[0]?.label).toBe("Tashkent, Tashkent, Uzbekistan");
  });

  it("parses notifications and handles invalid JSON", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);

    expect(parseNotifications(JSON.stringify([notification, { condition: "bad" }]))).toHaveLength(1);
    expect(parseNotifications("{")).toEqual([]);
    expect(warn).toHaveBeenCalled();

    warn.mockRestore();
  });

  it("saves and loads favorites and notifications", () => {
    const storage = new AppStorage(window.localStorage);

    storage.saveFavorites([location]);
    storage.saveNotifications([notification]);

    expect(storage.loadFavorites()[0]?.name).toBe("Tashkent");
    expect(storage.loadNotifications()[0]?.weatherCondition).toBe(WeatherCondition.Rainy);
  });
});
