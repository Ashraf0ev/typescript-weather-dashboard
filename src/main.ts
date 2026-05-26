import { WeatherApp } from "./components/WeatherApp";
import { WeatherApiClient } from "./services/weatherApi";
import { AppStorage } from "./services/storage";
import "./styles.css";

const root = document.querySelector<HTMLDivElement>("#root");

if (!root) {
  throw new Error("Root element was not found.");
}

const app = new WeatherApp(root, new WeatherApiClient(), new AppStorage(window.localStorage));

app.start();
