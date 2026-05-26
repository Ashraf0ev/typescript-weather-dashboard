import {
  NotificationCondition,
  type NotificationDraft,
  type NotificationMatch,
  WeatherNotification,
  type WeatherReport
} from "../types/weather";

export class NotificationService {
  public createNotification(draft: NotificationDraft, existing: WeatherNotification[]): WeatherNotification {
    return new WeatherNotification(
      this.getNextId(existing),
      draft.locationId,
      draft.condition,
      draft.threshold,
      draft.weatherCondition
    );
  }

  public findMatches(report: WeatherReport, notifications: WeatherNotification[]): NotificationMatch[] {
    return notifications
      .filter((notification) => notification.locationId === report.location.id)
      .filter((notification) => this.matches(report, notification))
      .map((notification) => ({
        notification,
        message: this.getMessage(report, notification)
      }));
  }

  private matches(report: WeatherReport, notification: WeatherNotification): boolean {
    if (notification.condition === NotificationCondition.TemperatureAbove) {
      return notification.threshold !== undefined && report.temperature >= notification.threshold;
    }

    if (notification.condition === NotificationCondition.TemperatureBelow) {
      return notification.threshold !== undefined && report.temperature <= notification.threshold;
    }

    return report.condition === notification.weatherCondition;
  }

  private getMessage(report: WeatherReport, notification: WeatherNotification): string {
    if (notification.condition === NotificationCondition.TemperatureAbove) {
      return `${report.location.name} is ${report.temperature}°C, above your ${notification.threshold}°C alert.`;
    }

    if (notification.condition === NotificationCondition.TemperatureBelow) {
      return `${report.location.name} is ${report.temperature}°C, below your ${notification.threshold}°C alert.`;
    }

    return `${report.location.name} weather is ${report.description.toLowerCase()}.`;
  }

  private getNextId(notifications: WeatherNotification[]): number {
    return notifications.reduce((maxId, notification) => Math.max(maxId, notification.id), 0) + 1;
  }
}
