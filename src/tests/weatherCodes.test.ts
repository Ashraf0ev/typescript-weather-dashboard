import { describe, expect, it } from "vitest";
import { WeatherCondition } from "../types/weather";
import { describeWeatherCode, getConditionIcon } from "../utils/weatherCodes";
import { InputValidation } from "../utils/validation";

describe("weather utilities", () => {
  it("maps weather codes to app conditions", () => {
    expect(describeWeatherCode(0).condition).toBe(WeatherCondition.Clear);
    expect(describeWeatherCode(3).condition).toBe(WeatherCondition.Cloudy);
    expect(describeWeatherCode(45).condition).toBe(WeatherCondition.Foggy);
    expect(describeWeatherCode(61).condition).toBe(WeatherCondition.Rainy);
    expect(describeWeatherCode(71).condition).toBe(WeatherCondition.Snowy);
    expect(describeWeatherCode(95).condition).toBe(WeatherCondition.Stormy);
    expect(describeWeatherCode(-1).condition).toBe(WeatherCondition.Unknown);
    expect(getConditionIcon(WeatherCondition.Snowy)).toBe("❄");
  });

  it("validates visible text and numbers", () => {
    expect(InputValidation.requireVisibleText("  New   York ", "City")).toBe("New York");
    expect(InputValidation.requireNumber(" 25 ", "Temperature")).toBe(25);
    expect(() => InputValidation.requireVisibleText("   ", "City")).toThrow(
      "City must contain visible characters."
    );
    expect(() => InputValidation.requireNumber("hot", "Temperature")).toThrow(
      "Temperature must be a valid number."
    );
  });
});
