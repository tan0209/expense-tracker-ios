# Expense Tracker (iOS / Expo)

Minimal React Native & Expo (TypeScript + Expo Router) starter project for tracking personal expenses on iOS, with full web preview and Jest testing support on Linux and macOS.

## Prerequisites

- **Node.js** 22+ and **npm**
- **Expo Go** on an iOS device (for live device preview without macOS), **EAS Build** for cloud iOS builds, or **Xcode** on macOS for local iOS Simulator builds

## Getting Started

Install dependencies:

```bash
npm install
```

Start the Expo development server:

```bash
npm start
```

Run the web preview (works on Linux & macOS):

```bash
npm run web
```

Run on iOS Simulator (macOS with Xcode):

```bash
npm run ios
```

## Scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the Expo Metro bundler |
| `npm run web` | Start the web preview in the browser |
| `npm run ios` | Launch in iOS Simulator (macOS) |
| `npm test` | Run Jest unit tests |
| `npm run typecheck` | Run TypeScript compiler checks (`tsc --noEmit`) |
| `npm run lint` | Run Expo ESLint checks (`expo lint`) |

## Project Structure

- `src/app/_layout.tsx` — Root Expo Router navigation layout
- `src/app/index.tsx` — Home Expenses screen
- `src/utils/expenses.ts` — Expense domain types and calculation/formatting helpers
- `src/utils/__tests__/` — Jest unit tests
- `app.json` — Expo app configuration (iOS, Android, and Web)
