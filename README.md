# Arca 🏠

A cozy budgeting app for iPhone. Your budget is a house with 4 rooms, and each room is a spending category that stays tidy when you're on track and gets a little messy when you overspend.

<p>
  <img src="docs/screenshot-home.png" width="260" alt="Home screen" />
  <img src="docs/screenshot-kitchen.png" width="260" alt="Kitchen room screen" />
</p>

## Features

- **House view (Home):** a dollhouse with 4 rooms, each showing spent / goal, a progress bar and a Tidy / Cluttered / Messy status chip
- **ⓘ on every room** explains what spending belongs there
- **4 room screens:** Living Room (Fun), Kitchen (Food), Bedroom (Bills), Garage (Transportation)
- **Monthly goals:** set a budget for each room
- **Add expenses** with an optional **receipt photo** (camera or photo library)
- **Double-tap** an expense (or tap its trash can) to delete it, with **Undo**
- **Live currency conversion** of what's left to spend into EUR and GBP
- **Saved on device:** everything persists after closing the app
- **Gentle alerts** when a room is getting close to its goal

## Assignment requirements

| Requirement | Where in the code |
|---|---|
| 4+ screens | `src/screens/` (Home + 4 rooms) |
| Data passed between screens | `HomeScreen.tsx` → `navigation.navigate(room.screen, room.params)`; rooms read `route.params` |
| Device capture | `src/components/RoomView.tsx` → camera / photo library (expo-image-picker) |
| Local storage | `src/storage.ts` (AsyncStorage) |
| Free API | `src/api.ts` (Frankfurter) |
| Enum | `src/types.ts` → `Category`, `RoomStatus` |
| Multi-tap | `src/components/RoomView.tsx` → `ExpenseRow` double-tap |
| App icon | `assets/icon.png`, configured in `app.json` |

See [PROPOSAL.md](PROPOSAL.md) for the app flow, wireframes and data shapes.

## API used

[Frankfurter](https://frankfurter.dev): free currency exchange rates, no API key needed.

```
GET https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR,GBP
```

## Tech

Expo SDK 58 · React Native · TypeScript · React Navigation (native stack) · AsyncStorage · expo-image-picker

## Setup

Requirements: Node.js, and either Xcode (iOS Simulator) or the Expo Go app on an iPhone.

```bash
git clone https://github.com/ryantannus/Arca.git
cd Arca
npm install
npx expo start --ios      # opens in the iOS Simulator
```

Or run `npx expo start` and scan the QR code with your iPhone camera to open it in Expo Go.

> Note: Expo Go shows its own icon on the home screen. The app's custom icon is `assets/icon.png` and appears in a standalone build.
