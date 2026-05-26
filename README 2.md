# Study Planner Dashboard

A premium-looking productivity dashboard for planning study tasks. The app is built with React, TypeScript, TailwindCSS, Vite, Vitest, React Testing Library, and Lucide icons.

## Features

- Add, edit, complete, delete, search, and filter study tasks.
- Light and dark mode toggle saved in `localStorage`.
- Task data saved in `localStorage`.
- Responsive dashboard layout for desktop, tablet, and mobile.
- Statistics cards for total, active, completed, and high-priority tasks.
- Completion progress bar.
- Priority badges: low, medium, high.
- Status badges: active and completed.
- Toast notifications for task actions.
- Empty state with an icon and helpful text.
- Accessible labels for every input and select field.

## Technology

- React
- TypeScript
- TailwindCSS
- Vite
- Vitest
- React Testing Library
- Lucide React
- ESLint with TypeScript recommended rules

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

Open the URL printed by Vite in the browser. Usually it is:

```text
http://127.0.0.1:5173/
```

If the port is busy, Vite will print another local port such as `5174`.

## Build

```bash
npm run build
```

The production build is generated in `dist`.

## Lint

```bash
npm run lint
```

The lint script uses ESLint with TypeScript recommended rules and must finish with `0` issues.

## Tests

```bash
npm run test
```

## Coverage

```bash
npm run coverage
```

Current coverage result:

```text
Statements: 97.64%
Branches:   90.19%
Functions:  95.08%
Lines:      97.64%
```

The HTML coverage report is generated in:

```text
coverage/index.html
```

## Folder Structure

```text
src/
  components/   Reusable React UI components
  hooks/        React hooks for tasks and theme mode
  services/     Task manager and storage classes
  styles/       TailwindCSS entry file
  tests/        Unit and integration tests
  types/        TypeScript interfaces, enums, and shared types
  utils/        Validation, statistics, date formatting, and task rules
  App.tsx       Main dashboard composition
  main.tsx      React application entry point
  index.html    Vite HTML file
```

## Screenshots

![Study Planner Dashboard](docs/dashboard-preview.svg)

Run the project with `npm run dev` and open the local Vite URL to see the interactive version.

## How To Use

1. Enter a task title.
2. Choose task priority.
3. Optionally select a due date.
4. Click `Add`.
5. Use the check button to mark a task completed or active.
6. Use edit and delete buttons to manage tasks.
7. Use status, priority, and search filters to find tasks.
8. Use the theme toggle in the header to switch between light and dark mode.

## TypeScript Concepts Used

- Interfaces for tasks, drafts, filters, statistics, toast messages, and storage contracts.
- Types for theme mode and filter values.
- Enums for task priority and task status.
- Classes for task management, validation errors, local storage, and memory storage.
- Modules for component, hook, service, utility, and type separation.
- Namespace `TaskRules` for task validation, formatting, statistics, and matching rules.
