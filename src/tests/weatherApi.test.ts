import { beforeEach, describe, expect, it, vi } from "vitest";
import { WeatherApiClient } from "../services/weatherApi";
import { Location, WeatherCondition } from "../types/weather";

const samarkand = new Location(1216265, "Samarkand", 39.6542, 66.9597, "Uzbekistan", "Samarqand");

const geocodingResponse = {
  results: [
    {
      id: 1216265,
      name: "Samarkand",
      latitude: 39.6542,
      longitude: 66.9597,
      country: "Uzbekistan",
      admin1: "Samarqand"
    }
  ]
};

const forecastResponse = {
  latitude: 39.65,
  longitude: 66.95,
  timezone: "Asia/Samarkand",
  current: {
    time: "2026-05-24T20:00",
    temperature_2m: 24,
    relative_humidity_2m: 45,
    weather_code: 3,
    wind_speed_10m: 12,
    cloud_cover: 68
  },
  daily: {
    time: ["2026-05-24", "2026-05-25"],
    weather_code: [3, 61],
    temperature_2m_max: [27, 25],
    temperature_2m_min: [17, 16]
  }
};

describe("WeatherApiClient", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          json: async () => geocodingResponse
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => forecastResponse
        })
    );
  });

  it("searches locations and maps API results", async () => {
    const client = new WeatherApiClient();
    const locations = await client.searchLocations("Samarkand");

    expect(locations[0]?.label).toBe("Samarkand, Samarqand, Uzbekistan");
    expect(fetch).toHaveBeenCalledWith(expect.objectContaining({ href: expect.stringContaining("name=Samarkand") }));
  });

  it("loads weather and maps forecast data", async () => {
    const client = new WeatherApiClient();
    const [location] = await client.searchLocations("Samarkand");
    const weather = await client.getWeather(location!);

    expect(weather.temperature).toBe(24);
    expect(weather.humidity).toBe(45);
    expect(weather.clouds).toBe(68);
    expect(weather.condition).toBe(WeatherCondition.Cloudy);
    expect(weather.forecast).toHaveLength(2);
    expect(weather.forecast[1]?.condition).toBe(WeatherCondition.Rainy);
  });

  it("rejects blank search input", async () => {
    const client = new WeatherApiClient();

    await expect(client.searchLocations("   ")).rejects.toThrow("City search must contain visible characters.");
  });

  it("throws clear errors when API responses fail", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({})
      })
    );

    const client = new WeatherApiClient();

    await expect(client.searchLocations("Paris")).rejects.toThrow("Could not search locations.");
    await expect(client.getWeather(samarkand)).rejects.toThrow("Could not load weather.");
  });
});
