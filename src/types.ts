// ★ ENUMS — the 4 spending categories (one per room) and how tidy a room looks.

export enum Category {
  Fun = 'Fun',
  Food = 'Food',
  Bills = 'Bills',
  Transport = 'Transport',
}

export enum RoomStatus {
  Tidy = 'Tidy', // under 75% of budget
  Cluttered = 'Cluttered', // 75% - 100%
  Messy = 'Messy', // over budget
}

export type Expense = {
  id: string;
  category: Category;
  amount: number;
  note: string;
  photoUri?: string; // receipt photo from the camera
  date: string; // ISO date string
};

export type Budgets = Record<Category, number>;

// Data passed from Home to every room screen (★ DATA PASSING)
export type RoomParams = {
  category: Category;
  roomName: string;
  emoji: string;
  label: string; // friendly name for the category, e.g. "Fun money"
  examples: string; // what kind of spending belongs in this room
};

// Every screen in the app and the params it receives
export type RootStackParamList = {
  Home: undefined;
  LivingRoom: RoomParams;
  Kitchen: RoomParams;
  Bedroom: RoomParams;
  Garage: RoomParams;
};

// The 4 rooms of the house, in the order of the sketch (Room 1 - Room 4)
export const ROOMS: { screen: Exclude<keyof RootStackParamList, 'Home'>; params: RoomParams }[] = [
  {
    screen: 'LivingRoom',
    params: { category: Category.Fun, roomName: 'Living Room', emoji: '🛋️', label: 'Fun money', examples: 'Going out, movies, hobbies, games, streaming' },
  },
  {
    screen: 'Kitchen',
    params: { category: Category.Food, roomName: 'Kitchen', emoji: '🍳', label: 'Food', examples: 'Groceries, restaurants, coffee, takeout' },
  },
  {
    screen: 'Bedroom',
    params: { category: Category.Bills, roomName: 'Bedroom', emoji: '🛏️', label: 'Bills and rent', examples: 'Rent, utilities, phone, internet, insurance' },
  },
  {
    screen: 'Garage',
    params: { category: Category.Transport, roomName: 'Garage', emoji: '🚗', label: 'Getting around', examples: 'Gas, transit, parking, rideshare, car repairs' },
  },
];

export const DEFAULT_BUDGETS: Budgets = {
  [Category.Fun]: 200,
  [Category.Food]: 400,
  [Category.Bills]: 900,
  [Category.Transport]: 150,
};

// Uses the RoomStatus enum to decide how messy a room looks
export function getRoomStatus(spent: number, budget: number): RoomStatus {
  if (budget <= 0) return spent > 0 ? RoomStatus.Messy : RoomStatus.Tidy;
  const ratio = spent / budget;
  if (ratio > 1) return RoomStatus.Messy;
  if (ratio >= 0.75) return RoomStatus.Cluttered;
  return RoomStatus.Tidy;
}

// How each status looks: room background, plus text/background colors for the status chip
export const STATUS_LOOK: Record<RoomStatus, { emoji: string; color: string; chipText: string; chipBg: string }> = {
  [RoomStatus.Tidy]: { emoji: '✨', color: '#FFF4DC', chipText: '#3F5530', chipBg: '#E7EEDD' },
  [RoomStatus.Cluttered]: { emoji: '🧦', color: '#F3E3C3', chipText: '#7A4510', chipBg: '#F6E6CF' },
  [RoomStatus.Messy]: { emoji: '🧹', color: '#D9CBB5', chipText: '#8E2E22', chipBg: '#F6DDD8' },
};
