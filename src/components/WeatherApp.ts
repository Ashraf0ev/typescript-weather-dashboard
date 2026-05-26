import { NotificationService } from "../services/notificationService";
import type { AppStorage } from "../services/storage";
import type { WeatherApi } from "../services/weatherApi";
import {
  NotificationCondition,
  type NotificationDraft,
  type NotificationMatch,
  WeatherCondition,
  type Location,
  type WeatherNotification,
  type WeatherReport
} from "../types/weather";
import { getConditionIcon } from "../utils/weatherCodes";
import { InputValidation } from "../utils/validation";

export class WeatherApp {
  private searchResults: Location[] = [];
  private favorites: Location[] = [];
  private notifications: WeatherNotification[] = [];
  private selectedReport: WeatherReport | null = null;
  private notificationMatches: NotificationMatch[] = [];
  private isLoading = false;
  private message = "";
  private readonly notificationService = new NotificationService();

  public constructor(
    private readonly root: HTMLElement,
    private readonly weatherApi: WeatherApi,
    private readonly storage: AppStorage
  ) {}

  public start(): void {
    this.favorites = this.storage.loadFavorites();
    this.notifications = this.storage.loadNotifications();
    this.render();
    this.root.addEventListener("submit", (event) => void this.handleSubmit(event));
    this.root.addEventListener("click", (event) => void this.handleClick(event));
    this.root.addEventListener("change", (event) => this.handleChange(event));
  }

  private async handleSubmit(event: SubmitEvent): Promise<void> {
    const form = event.target;

    if (!(form instanceof HTMLFormElement)) {
      return;
    }

    event.preventDefault();

    if (form.dataset.form === "search") {
      await this.searchWeather(form);
    }

    if (form.dataset.form === "subscription") {
      this.createSubscription(form);
    }
  }

  private async handleClick(event: MouseEvent): Promise<void> {
    const target = event.target;

    if (!(target instanceof HTMLElement)) {
      return;
    }

    const actionElement = target.closest<HTMLElement>("[data-action]");

    if (!actionElement) {
      return;
    }

    const action = actionElement.dataset.action;
    const id = Number(actionElement.dataset.id);

    if (action === "load-result") {
      await this.loadWeather(this.findLocation(id, this.searchResults));
    }

    if (action === "load-favorite") {
      await this.loadWeather(this.findLocation(id, this.favorites));
    }

    if (action === "add-favorite" && this.selectedReport) {
      this.addFavorite(this.selectedReport.location);
    }

    if (action === "remove-favorite") {
      this.removeFavorite(id);
    }

    if (action === "remove-notification") {
      this.removeNotification(id);
    }
  }

  private handleChange(event: Event): void {
    const target = event.target;

    if (!(target instanceof HTMLSelectElement) || target.id !== "notification-condition") {
      return;
    }

    this.render();
  }

  private async searchWeather(form: HTMLFormElement): Promise<void> {
    const data = new FormData(form);
    const query = String(data.get("city") ?? "");

    try {
      this.setLoading("Searching weather locations...");
      this.searchResults = await this.weatherApi.searchLocations(query);

      if (this.searchResults.length === 0) {
        this.message = "No locations found. Try another city or town.";
        this.selectedReport = null;
      } else {
        await this.loadWeather(this.searchResults[0]!);
        this.message = `Found ${this.searchResults.length} location option${this.searchResults.length === 1 ? "" : "s"}.`;
      }
    } catch (error) {
      this.showError(error);
    } finally {
      this.isLoading = false;
      this.render();
    }
  }

  private async loadWeather(location: Location): Promise<void> {
    try {
      this.setLoading(`Loading weather for ${location.name}...`);
      this.selectedReport = await this.weatherApi.getWeather(location);
      this.notificationMatches = this.notificationService.findMatches(
        this.selectedReport,
        this.notifications
      );
      this.message = `Weather loaded for ${location.label}.`;
    } catch (error) {
      this.showError(error);
    } finally {
      this.isLoading = false;
      this.render();
    }
  }

  private createSubscription(form: HTMLFormElement): void {
    try {
      const data = new FormData(form);
      const condition = String(data.get("condition")) as NotificationCondition;
      const draft: NotificationDraft = {
        locationId: Number(data.get("locationId")),
        condition
      };

      if (!this.favorites.some((location) => location.id === draft.locationId)) {
        throw new Error("Add at least one favorite location before subscribing.");
      }

      if (
        condition === NotificationCondition.TemperatureAbove ||
        condition === NotificationCondition.TemperatureBelow
      ) {
        draft.threshold = InputValidation.requireNumber(
          String(data.get("threshold") ?? ""),
          "Temperature threshold"
        );
      }

      if (condition === NotificationCondition.WeatherCondition) {
        draft.weatherCondition = String(data.get("weatherCondition")) as WeatherCondition;
      }

      this.notifications = [
        this.notificationService.createNotification(draft, this.notifications),
        ...this.notifications
      ];
      this.storage.saveNotifications(this.notifications);
      this.message = "Weather notification subscription saved.";
      this.refreshMatches();
      this.render();
    } catch (error) {
      this.showError(error);
      this.render();
    }
  }

  private addFavorite(location: Location): void {
    if (this.favorites.some((favorite) => favorite.id === location.id)) {
      this.message = "This location is already in favorites.";
      this.render();
      return;
    }

    this.favorites = [location, ...this.favorites];
    this.storage.saveFavorites(this.favorites);
    this.message = `${location.name} added to favorites.`;
    this.render();
  }

  private removeFavorite(id: number): void {
    this.favorites = this.favorites.filter((location) => location.id !== id);
    this.notifications = this.notifications.filter((notification) => notification.locationId !== id);
    this.storage.saveFavorites(this.favorites);
    this.storage.saveNotifications(this.notifications);
    this.message = "Favorite location removed.";
    this.refreshMatches();
    this.render();
  }

  private removeNotification(id: number): void {
    this.notifications = this.notifications.filter((notification) => notification.id !== id);
    this.storage.saveNotifications(this.notifications);
    this.message = "Notification subscription removed.";
    this.refreshMatches();
    this.render();
  }

  private refreshMatches(): void {
    this.notificationMatches = this.selectedReport
      ? this.notificationService.findMatches(this.selectedReport, this.notifications)
      : [];
  }

  private findLocation(id: number, locations: Location[]): Location {
    const location = locations.find((item) => item.id === id);

    if (!location) {
      throw new Error("Location could not be found.");
    }

    return location;
  }

  private setLoading(message: string): void {
    this.isLoading = true;
    this.message = message;
    this.render();
  }

  private showError(error: unknown): void {
    this.message = error instanceof Error ? error.message : "Something went wrong.";
  }

  private render(): void {
    this.root.innerHTML = `
      <main class="app-shell">
        <div class="background background-light"></div>
        <div class="background background-dark"></div>
        <section class="dashboard">
          ${this.renderHeader()}
          <section class="layout">
            <div class="main-column">
              ${this.renderSearch()}
              ${this.renderWeatherDetails()}
              ${this.renderForecast()}
            </div>
            <aside class="side-column">
              ${this.renderFavorites()}
              ${this.renderSubscriptions()}
              ${this.renderAlerts()}
            </aside>
          </section>
        </section>
      </main>
    `;
  }

  private renderHeader(): string {
    return `
      <header class="hero-card">
        <div>
          <p class="pill">☁ Weather dashboard</p>
          <h1>Weather Application</h1>
          <p class="hero-copy">Search city weather, save favorite locations, and create notification rules.</p>
        </div>
        <div class="hero-status">
          <span>${new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }).format(new Date())}</span>
          <strong>${this.isLoading ? "Loading..." : "Live public API"}</strong>
        </div>
      </header>
    `;
  }

  private renderSearch(): string {
    return `
      <section class="glass-card">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Search</p>
            <h2>Find weather by city or town</h2>
          </div>
          <span class="icon-bubble">⌕</span>
        </div>
        <form class="search-form" data-form="search" novalidate>
          <label for="city-search">City or town</label>
          <div class="inline-form">
            <input id="city-search" name="city" type="text" placeholder="Example: Samarkand" required />
            <button type="submit">${this.isLoading ? "Searching..." : "Search"}</button>
          </div>
        </form>
        ${this.message ? `<p class="message">${this.escapeHtml(this.message)}</p>` : ""}
        ${this.renderSearchResults()}
      </section>
    `;
  }

  private renderSearchResults(): string {
    if (this.searchResults.length === 0) {
      return "";
    }

    return `
      <div class="result-list" aria-label="Search results">
        ${this.searchResults
          .map(
            (location) => `
              <button class="result-chip" type="button" data-action="load-result" data-id="${location.id}">
                ${this.escapeHtml(location.label)}
              </button>
            `
          )
          .join("")}
      </div>
    `;
  }

  private renderWeatherDetails(): string {
    if (!this.selectedReport) {
      return `
        <section class="empty-card">
          <div class="empty-icon">☀</div>
          <h2>No weather selected yet.</h2>
          <p>Search for a city or open a favorite location to view current conditions.</p>
        </section>
      `;
    }

    const report = this.selectedReport;

    return `
      <section class="weather-card">
        <div class="weather-main">
          <div>
            <p class="eyebrow">Current weather</p>
            <h2>${this.escapeHtml(report.location.label)}</h2>
            <p>${getConditionIcon(report.condition)} ${this.escapeHtml(report.description)}</p>
          </div>
          <div class="temperature">${Math.round(report.temperature)}°C</div>
        </div>
        <div class="metric-grid">
          ${this.renderMetric("Humidity", `${report.humidity}%`, "◌")}
          ${this.renderMetric("Wind speed", `${report.windSpeed} km/h`, "↗")}
          ${this.renderMetric("Cloud cover", `${report.clouds}%`, "☁")}
          ${this.renderMetric("Condition", report.condition, "◎")}
        </div>
        <button class="secondary-button" type="button" data-action="add-favorite">Add to favorites</button>
      </section>
    `;
  }

  private renderForecast(): string {
    if (!this.selectedReport) {
      return "";
    }

    return `
      <section class="glass-card">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Forecast</p>
            <h2>Short-term forecast</h2>
          </div>
          <span class="icon-bubble">◷</span>
        </div>
        <div class="forecast-grid">
          ${this.selectedReport.forecast
            .map(
              (day) => `
                <article class="forecast-card">
                  <strong>${this.formatForecastDate(day.date)}</strong>
                  <span>${getConditionIcon(day.condition)} ${this.escapeHtml(day.description)}</span>
                  <p>${Math.round(day.minTemperature)}° / ${Math.round(day.maxTemperature)}°C</p>
                </article>
              `
            )
            .join("")}
        </div>
      </section>
    `;
  }

  private renderFavorites(): string {
    return `
      <section class="glass-card">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Favorites</p>
            <h2>Saved locations</h2>
          </div>
          <span class="icon-bubble">★</span>
        </div>
        ${
          this.favorites.length === 0
            ? '<p class="muted">No favorites yet. Search and add a location.</p>'
            : this.favorites
                .map(
                  (location) => `
                    <div class="favorite-row">
                      <button type="button" data-action="load-favorite" data-id="${location.id}">
                        ${this.escapeHtml(location.label)}
                      </button>
                      <button class="remove-button" type="button" data-action="remove-favorite" data-id="${location.id}" aria-label="Remove ${this.escapeAttribute(location.name)}">
                        Remove
                      </button>
                    </div>
                  `
                )
                .join("")
        }
      </section>
    `;
  }

  private renderSubscriptions(): string {
    const selectedCondition =
      this.root.querySelector<HTMLSelectElement>("#notification-condition")?.value ??
      NotificationCondition.TemperatureAbove;

    return `
      <section class="glass-card">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Notifications</p>
            <h2>Weather subscriptions</h2>
          </div>
          <span class="icon-bubble">!</span>
        </div>
        <form class="subscription-form" data-form="subscription" novalidate>
          <label for="notification-location">Location</label>
          <select id="notification-location" name="locationId" required>
            ${this.favorites
              .map((location) => `<option value="${location.id}">${this.escapeHtml(location.label)}</option>`)
              .join("")}
          </select>

          <label for="notification-condition">Condition</label>
          <select id="notification-condition" name="condition" required>
            <option value="${NotificationCondition.TemperatureAbove}" ${selectedCondition === NotificationCondition.TemperatureAbove ? "selected" : ""}>Temperature above</option>
            <option value="${NotificationCondition.TemperatureBelow}" ${selectedCondition === NotificationCondition.TemperatureBelow ? "selected" : ""}>Temperature below</option>
            <option value="${NotificationCondition.WeatherCondition}" ${selectedCondition === NotificationCondition.WeatherCondition ? "selected" : ""}>Weather condition</option>
          </select>

          <label for="temperature-threshold">Temperature threshold</label>
          <input id="temperature-threshold" name="threshold" type="number" placeholder="Example: 30" />

          <label for="weather-condition">Weather condition</label>
          <select id="weather-condition" name="weatherCondition">
            ${Object.values(WeatherCondition)
              .filter((condition) => condition !== WeatherCondition.Unknown)
              .map((condition) => `<option value="${condition}">${condition}</option>`)
              .join("")}
          </select>

          <button type="submit">Subscribe</button>
        </form>
        ${this.renderNotificationList()}
      </section>
    `;
  }

  private renderNotificationList(): string {
    if (this.notifications.length === 0) {
      return '<p class="muted">No notification rules yet.</p>';
    }

    return `
      <div class="subscription-list">
        ${this.notifications
          .map((notification) => {
            const location = this.favorites.find((favorite) => favorite.id === notification.locationId);
            return `
              <div class="subscription-row">
                <span>${this.escapeHtml(location?.name ?? "Location")} · ${this.escapeHtml(this.describeNotification(notification))}</span>
                <button class="remove-button" type="button" data-action="remove-notification" data-id="${notification.id}">Remove</button>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  private renderAlerts(): string {
    return `
      <section class="glass-card">
        <div class="section-heading">
          <div>
            <p class="eyebrow">Alerts</p>
            <h2>Matched notifications</h2>
          </div>
          <span class="icon-bubble">⚑</span>
        </div>
        ${
          this.notificationMatches.length === 0
            ? '<p class="muted">No active weather alerts for the selected location.</p>'
            : this.notificationMatches
                .map((match) => `<p class="alert-message">${this.escapeHtml(match.message)}</p>`)
                .join("")
        }
      </section>
    `;
  }

  private renderMetric(label: string, value: string, icon: string): string {
    return `
      <article class="metric-card">
        <span>${icon}</span>
        <p>${label}</p>
        <strong>${this.escapeHtml(value)}</strong>
      </article>
    `;
  }

  private describeNotification(notification: WeatherNotification): string {
    if (notification.condition === NotificationCondition.TemperatureAbove) {
      return `above ${notification.threshold}°C`;
    }

    if (notification.condition === NotificationCondition.TemperatureBelow) {
      return `below ${notification.threshold}°C`;
    }

    return `${notification.weatherCondition} weather`;
  }

  private formatForecastDate(date: string): string {
    return new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric"
    }).format(new Date(`${date}T00:00:00`));
  }

  private escapeHtml(value: string): string {
    return value
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  private escapeAttribute(value: string): string {
    return this.escapeHtml(value);
  }
}
