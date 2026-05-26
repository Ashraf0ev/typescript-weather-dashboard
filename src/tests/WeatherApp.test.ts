import { beforeEach, describe, expect, it } from "vitest";
import { WeatherApp } from "../components/WeatherApp";
import { AppStorage } from "../services/storage";
import type { WeatherApi } from "../services/weatherApi";
import {
  Location,
  NotificationCondition,
  WeatherCondition,
  type WeatherReport
} from "../types/weather";

const samarkand = new Location(1, "Samarkand", 39.65, 66.95, "Uzbekistan", "Samarqand");
const london = new Location(2, "London", 51.5, -0.12, "United Kingdom", "England");

class MockWeatherApi implements WeatherApi {
  public async searchLocations(_query: string): Promise<Location[]> {
    return [samarkand, london];
  }

  public async getWeather(location: Location): Promise<WeatherReport> {
    return {
      location,
      temperature: 31,
      humidity: 44,
      clouds: 12,
      windSpeed: 9,
      condition: WeatherCondition.Clear,
      description: "Clear sky",
      forecast: [
        {
          date: "2026-05-24",
          minTemperature: 20,
          maxTemperature: 33,
          condition: WeatherCondition.Clear,
          description: "Clear sky"
        },
        {
          date: "2026-05-25",
          minTemperature: 18,
          maxTemperature: 30,
          condition: WeatherCondition.Rainy,
          description: "Rainy"
        }
      ]
    };
  }
}

function getElement<T extends Element>(root: ParentNode, selector: string, type: new (...args: never[]) => T): T {
  const element = root.querySelector(selector);

  if (!(element instanceof type)) {
    throw new Error(`Expected ${selector} to match ${type.name}.`);
  }

  return element;
}

async function settle(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
}

describe("WeatherApp", () => {
  let root: HTMLDivElement;

  beforeEach(() => {
    window.localStorage.clear();
    root = document.createElement("div");
    document.body.replaceChildren(root);
  });

  it("renders accessible forms and empty state", () => {
    const app = new WeatherApp(root, new MockWeatherApi(), new AppStorage(window.localStorage));

    app.start();

    expect(root.textContent).toContain("Weather Application");
    expect(getElement(root, 'label[for="city-search"]', HTMLLabelElement).textContent).toContain("City");
    expect(getElement(root, "#city-search", HTMLInputElement).id).toBe("city-search");
    expect(root.textContent).toContain("No weather selected yet.");
  });

  it("searches weather, adds favorite, subscribes and removes items", async () => {
    const app = new WeatherApp(root, new MockWeatherApi(), new AppStorage(window.localStorage));
    app.start();

    const searchInput = getElement(root, "#city-search", HTMLInputElement);
    searchInput.value = "Samarkand";
    getElement(root, '[data-form="search"]', HTMLFormElement).dispatchEvent(
      new SubmitEvent("submit", { bubbles: true, cancelable: true })
    );
    await settle();

    expect(root.textContent).toContain("Samarkand, Samarqand, Uzbekistan");
    expect(root.textContent).toContain("31°C");
    expect(root.textContent).toContain("Short-term forecast");

    getElement(root, '[data-action="add-favorite"]', HTMLButtonElement).click();
    expect(root.textContent).toContain("Samarkand added to favorites.");

    const conditionSelect = getElement(root, "#notification-condition", HTMLSelectElement);
    conditionSelect.value = NotificationCondition.TemperatureAbove;
    conditionSelect.dispatchEvent(new Event("change", { bubbles: true }));

    getElement(root, "#temperature-threshold", HTMLInputElement).value = "30";
    getElement(root, '[data-form="subscription"]', HTMLFormElement).dispatchEvent(
      new SubmitEvent("submit", { bubbles: true, cancelable: true })
    );

    expect(root.textContent).toContain("Weather notification subscription saved.");
    expect(root.textContent).toContain("above your 30°C alert");

    getElement(root, '[data-action="remove-notification"]', HTMLButtonElement).click();
    expect(root.textContent).toContain("Notification subscription removed.");

    getElement(root, '[data-action="remove-favorite"]', HTMLButtonElement).click();
    expect(root.textContent).toContain("Favorite location removed.");
  });

  it("shows validation errors for blank search and subscription threshold", async () => {
    class FailingSearchApi extends MockWeatherApi {
      public override async searchLocations(query: string): Promise<Location[]> {
        if (query.trim().length === 0) {
          throw new Error("City search must contain visible characters.");
        }

        return super.searchLocations(query);
      }
    }

    const app = new WeatherApp(root, new FailingSearchApi(), new AppStorage(window.localStorage));
    app.start();

    getElement(root, "#city-search", HTMLInputElement).value = "   ";
    getElement(root, '[data-form="search"]', HTMLFormElement).dispatchEvent(
      new SubmitEvent("submit", { bubbles: true, cancelable: true })
    );
    await settle();

    expect(root.textContent).toContain("City search must contain visible characters.");

    root.innerHTML = "";
    const appWithFavorite = new WeatherApp(root, new MockWeatherApi(), new AppStorage(window.localStorage));
    window.localStorage.setItem("weather-dashboard:favorites", JSON.stringify([samarkand]));
    appWithFavorite.start();

    getElement(root, "#temperature-threshold", HTMLInputElement).value = "   ";
    getElement(root, '[data-form="subscription"]', HTMLFormElement).dispatchEvent(
      new SubmitEvent("submit", { bubbles: true, cancelable: true })
    );

    expect(root.textContent).toContain("Temperature threshold must contain visible characters.");
  });
});
