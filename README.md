# StudyFlow - Smart Academic Planner

StudyFlow is a Mobile Programming final project for planning academic work, managing deadlines, running Pomodoro focus sessions, and tracking local progress.

## Technologies

- React Native
- Expo
- Expo Router
- SQLite
- Gemini API

## Main Features

- Add, complete, and delete academic tasks
- Store tasks locally with SQLite
- Prioritize tasks by deadline, importance, difficulty, and estimated time
- View task deadlines in a weekly calendar
- Run 60-minute Pomodoro focus sessions with 10-minute breaks
- Save completed focus sessions locally
- Track task and study-session statistics
- Generate a short study recommendation with Gemini API
- View read-only app settings from the Home screen
- Keep deadline reminder logic ready for mobile notification testing

## Screens

- Home
- Tasks
- Add Task
- Calendar
- Pomodoro
- Statistics
- API Recommendation
- Settings

## Local Data Management

StudyFlow stores tasks, categories, and completed Pomodoro sessions on the device with SQLite. The app can load dashboard, calendar, task, and statistics data from the local database without requiring a remote backend.

## External API Integration

The API Recommendation screen uses Gemini API to generate a short study suggestion. The API key is read from `EXPO_PUBLIC_GEMINI_API_KEY` and must not be hardcoded in source files.

## Environment Configuration

Create a local `.env` file using `.env.example` as the template:

```bash
EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
```

The real `.env` file must stay local and must not be committed.

## How To Run The Project

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the Expo development server:

   ```bash
   npx expo start
   ```

3. Open the app with Expo Go or an Android emulator from the Expo CLI options.

## Android Emulator Note

Android bottom navigation supports a limited number of visible items. StudyFlow keeps 6 visible bottom tabs:

- Home
- Tasks
- Calendar
- Pomodoro
- Statistics
- API

Settings is available from the Home screen and is hidden from the bottom tab bar.
