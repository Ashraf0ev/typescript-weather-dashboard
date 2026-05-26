import { describe, expect, it } from "vitest";
import { NotificationService } from "../services/notificationService";
import {
  Location,
  NotificationCondition,
  WeatherCondition,
  WeatherNotification,
  type WeatherReport
} from "../types/weather";

const location = new Location(2, "London", 51.5, -0.12, "United Kingdom", "England");
const report: WeatherReport = {
  location,
  temperature: 31,
  humidity: 52,
  clouds: 20,
  windSpeed: 11,
  condition: WeatherCondition.Clear,
  description: "Clear sky",
  forecast: []
};

describe("NotificationService", () => {
  it("creates notifications with the next id", () => {
    const service = new NotificationService();
    const created = service.createNotification(
      {
        locationId: 2,
        condition: NotificationCondition.TemperatureAbove,
        threshold: 30
      },
      [new WeatherNotification(4, 2, NotificationCondition.WeatherCondition)]
    );

    expect(created.id).toBe(5);
  });

  it("finds matching temperature and weather condition alerts", () => {
    const service = new NotificationService();
    const matches = service.findMatches(report, [
      new WeatherNotification(1, 2, NotificationCondition.TemperatureAbove, 30),
      new WeatherNotification(2, 2, NotificationCondition.WeatherCondition, undefined, WeatherCondition.Clear),
      new WeatherNotification(3, 2, NotificationCondition.TemperatureBelow, 0),
      new WeatherNotification(4, 99, NotificationCondition.TemperatureAbove, 20)
    ]);

    expect(matches).toHaveLength(2);
    expect(matches[0]?.message).toContain("above your 30°C alert");
    expect(matches[1]?.message).toContain("clear sky");
  });
});
