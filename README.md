# TypeScript Weather Dashboard

A no-framework TypeScript weather application. It uses the public Open-Meteo API to search cities, show current weather, display a short-term forecast, save favorite locations, and create weather notification rules.

## Important Requirement

This project does **not** use React, Vue, Angular, or any other JavaScript framework/library for the application UI. The app is implemented with TypeScript modules, classes, interfaces, browser DOM APIs, HTML, and CSS.

## Features

- Search weather by city or town.
- Display current temperature, humidity, wind speed, cloud cover, and weather condition.
- Display a short-term forecast.
- Save locations to Favorites.
- Open weather details from any favorite location.
- Remove locations from Favorites.
- Create weather notification subscriptions for favorite locations.
- Notification rule types:
  - Temperature above a selected threshold.
  - Temperature below a selected threshold.
  - Specific weather condition such as clear, cloudy, rainy, snowy, stormy, or foggy.
- Remove notification subscriptions.
- Store Favorites and notification rules in `localStorage`.
- Validate user input so text fields cannot contain only spaces.
- Responsive premium dashboard design.

## Public API

The project uses Open-Meteo, which does not require an API key:

- Geocoding API: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast API: `https://api.open-meteo.com/v1/forecast`

## Node.js Version

This project was prepared with:

```bash
node v25.2.1
npm 11.6.2
```

## Installation

```bash
npm install
```

## Run Locally

```bash
npm run dev
```

Open the local URL printed by Vite, usually:

```text
http://127.0.0.1:5173/
```

## Build

```bash
npm run build
```

The production build is generated in `dist`.

## Lint

```bash
npm run lint
```

ESLint is configured with TypeScript recommended rules. The project should have `0` lint issues.

## Tests

```bash
npm run test
```

## Coverage Report

```bash
npm run coverage
```

Current coverage result:

```text
Statements: 92.42%
Branches:   82.23%
Functions:  98.21%
Lines:      92.42%
```

The HTML coverage report is generated in:

```text
coverage/index.html
```

## Folder Structure

```text
src/
  components/      DOM-based WeatherApp class and UI rendering
  services/        Weather API client, app storage, notification logic
  tests/           Vitest unit and integration tests
  types/           Interfaces, enums, and classes for weather data
  utils/           Weather code mapping and input validation
  index.html       Vite HTML entry file
  main.ts          Application bootstrap
  styles.css       Premium responsive dashboard styling
```

## TypeScript Concepts Used

- Interfaces for public API response structures and app data models.
- Classes for `Location`, `WeatherNotification`, `WeatherApp`, `WeatherApiClient`, `AppStorage`, and `NotificationService`.
- Enums for weather conditions and notification condition types.
- Modules for separating services, UI, utilities, tests, and types.
- Namespace `InputValidation` for validation helpers.
- Strict TypeScript settings and explicit error handling.

## How To Use

1. Enter a city or town in the search field.
2. Click `Search`.
3. Select a search result if multiple locations are found.
4. Review current weather and forecast.
5. Click `Add to favorites` to save the selected location.
6. Use Favorites to reopen saved locations.
7. Create notification subscriptions for favorite locations.
8. Remove favorites or subscriptions when needed.

## Screenshots

Run the project with `npm run dev` and open the Vite URL. The interface uses a modern glass dashboard layout with current weather, forecast cards, favorites, and subscriptions.
