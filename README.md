# StudyFlow - Smart Academic Planner

StudyFlow is a mobile academic planning app built for managing study tasks, deadlines, Pomodoro focus sessions, and local progress tracking.

## Technologies

- React Native
- Expo
- Expo Router
- SQLite

## Main Features

- Add, complete, and delete academic tasks
- Store tasks locally with SQLite
- Prioritize tasks by deadline, importance, difficulty, and estimated time
- View task deadlines in a weekly calendar
- Run 60-minute Pomodoro focus sessions with 10-minute breaks
- Save completed focus sessions locally
- Track task and study-session statistics
- View read-only app settings from the Home screen
- Keep deadline reminder logic ready for mobile notification testing

## Screens

- Home
- Tasks
- Add Task
- Calendar
- Pomodoro
- Statistics
- Settings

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

Android bottom navigation supports a limited number of visible items. StudyFlow keeps only five visible bottom tabs:

- Home
- Tasks
- Calendar
- Pomodoro
- Statistics

Settings is available from the Home screen and is hidden from the bottom tab bar.
