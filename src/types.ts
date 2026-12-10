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
  { screen: 'LivingRoom', params: { category: Category.Fun, roomName: 'Living Room', emoji: '🛋️' } },
  { screen: 'Kitchen', params: { category: Category.Food, roomName: 'Kitchen', emoji: '🍳' } },
  { screen: 'Bedroom', params: { category: Category.Bills, roomName: 'Bedroom', emoji: '🛏️' } },
  { screen: 'Garage', params: { category: Category.Transport, roomName: 'Garage', emoji: '🚗' } },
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

export const STATUS_LOOK: Record<RoomStatus, { emoji: string; color: string; message: string }> = {
  [RoomStatus.Tidy]: { emoji: '✨', color: '#FFF4DC', message: 'Clean and cozy!' },
  [RoomStatus.Cluttered]: { emoji: '🧦', color: '#F3E3C3', message: 'A little cluttered, almost at your goal.' },
  [RoomStatus.Messy]: { emoji: '🧹', color: '#D9CBB5', message: 'Needs some tidying. It will clean up as you get back on track.' },
};
