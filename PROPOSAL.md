# Arca — Project Proposal

## App summary

**Arca** is a budgeting app built around one simple, visual home screen: a cozy house split into 4 rooms. Each room is a spending category, so you can see how your budget is doing at a glance. The name comes from the Latin *arca*, the strongbox where Roman families kept their money.

| Room | Category |
|---|---|
| 🛋️ Living Room | Fun (entertainment, hobbies, shopping) |
| 🍳 Kitchen | Food (groceries, eating out) |
| 🛏️ Bedroom | Bills & essentials (rent, utilities, phone) |
| 🚗 Garage | Transportation (gas, transit, rideshare) |

Each room reacts to spending, always in a warm, encouraging tone:
- **✨ Tidy**: under 75% of the monthly goal
- **🧦 Cluttered**: 75%–100% of the goal
- **🧹 Messy**: over the goal (it tidies itself up again when spending gets back on track or a new month starts)

## App flow

```
            ┌──────────────────────────┐
            │        HOME SCREEN       │
            │  total + € / £ (API)     │
            │  ┌──────────┬──────────┐ │
            │  │ Living   │ Kitchen  │ │
            │  ├──────────┼──────────┤ │
            │  │ Bedroom  │ Garage   │ │
            │  └──────────┴──────────┘ │
            └──┬──────┬──────┬──────┬──┘
     tap room  │      │      │      │   (sends category, roomName, emoji)
               ▼      ▼      ▼      ▼
         Living    Kitchen  Bedroom  Garage     ← 4 room screens
         Room                                      • set monthly goal
                                                   • add expense (+ receipt photo)
                                                   • list expenses (double-tap = delete)
               └──────── "‹ Home" back ────────┘
```

## Wireframes

![Arca wireframes](docs/wireframes.png)

Hand-drawn sketches: [`docs/sketch-original.jpg`](docs/sketch-original.jpg) and [`docs/sketch-home-screen.jpg`](docs/sketch-home-screen.jpg).

**Home screen**
```
┌─────────────────────────┐
│          ARCA           │
│ Spent this month $345   │
│ ≈ €317 · £265   ← API   │
│        /\  roof         │
│ ┌──────────┬──────────┐ │
│ │ Room 1   │ Room 2   │ │
│ │ Living   │ Kitchen  │ │
│ │ ▓▓░░ $/$ │ ▓▓▓░ $/$ │ │
│ ├──────────┼──────────┤ │
│ │ Room 3   │ Room 4   │ │
│ │ Bedroom  │ Garage   │ │
│ └──────────┴──────────┘ │
│ 🧺 gentle alert banner  │
└─────────────────────────┘
```

**Room screen (one per room)**
```
┌─────────────────────────┐
│ ‹ Home     🍳 Kitchen   │
│ Food · Cluttered 🧦     │
│ Spent $345 · Left $55   │
│ Monthly goal [$400][Save]│
│ Add expense             │
│ $[   ] [note        ]   │
│ [📷 Receipt photo] [Add]│
│ Expenses                │
│ 🖼 Groceries     $345   │  ← double-tap to delete
└─────────────────────────┘
```

## Data shapes

```ts
enum Category { Fun = 'Fun', Food = 'Food', Bills = 'Bills', Transport = 'Transport' }
enum RoomStatus { Tidy = 'Tidy', Cluttered = 'Cluttered', Messy = 'Messy' }

type Expense = {
  id: string;
  category: Category;
  amount: number;
  note: string;
  photoUri?: string; // receipt photo
  date: string;      // ISO date
};

type Budgets = Record<Category, number>;
```

**Stored data (AsyncStorage)**
```json
// key "arca.expenses"
[{ "id": "1765400000000", "category": "Food", "amount": 345, "note": "Groceries",
   "photoUri": "file:///.../receipt.jpg", "date": "2026-12-10T22:07:00.000Z" }]

// key "arca.budgets"
{ "Fun": 200, "Food": 400, "Bills": 900, "Transport": 150 }
```

**Navigation params (Home → room screen)**
```json
{ "category": "Food", "roomName": "Kitchen", "emoji": "🍳" }
```

**API response** (`GET https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR,GBP`)
```json
{ "amount": 1.0, "base": "USD", "date": "2026-12-10", "rates": { "EUR": 0.92123, "GBP": 0.76848 } }
```

## Requirements map

| Requirement | Where |
|---|---|
| 4+ screens | `src/screens/` — Home, LivingRoom, Kitchen, Bedroom, Garage (5) |
| Data passed between screens | `HomeScreen.tsx` `navigation.navigate(room.screen, room.params)` → each room screen reads `route.params` |
| Device capture (camera) | `RoomView.tsx` `takeWithCamera()` / `chooseFromLibrary()` (expo-image-picker) |
| Local storage | `src/storage.ts` (AsyncStorage) used by `src/BudgetContext.tsx` |
| Free API | `src/api.ts` (Frankfurter), shown on `HomeScreen.tsx` |
| Enum | `src/types.ts` — `Category`, `RoomStatus` |
| Multi-tap | `RoomView.tsx` `ExpenseRow` — double-tap an expense to delete |
| App icon | `assets/icon.png` (1024×1024), set in `app.json` |
