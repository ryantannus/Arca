// ★ LOCAL STORAGE — saves expenses and budgets so they survive closing the app.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Budgets, DEFAULT_BUDGETS, Expense } from './types';

const EXPENSES_KEY = 'arca.expenses';
const BUDGETS_KEY = 'arca.budgets';

export async function loadExpenses(): Promise<Expense[]> {
  try {
    const json = await AsyncStorage.getItem(EXPENSES_KEY);
    return json ? (JSON.parse(json) as Expense[]) : []; // first launch: nothing saved yet
  } catch (e) {
    console.warn('Could not load expenses', e);
    return [];
  }
}

export async function saveExpenses(expenses: Expense[]): Promise<void> {
  try {
    await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
  } catch (e) {
    console.warn('Could not save expenses', e);
  }
}

export async function loadBudgets(): Promise<Budgets> {
  try {
    const json = await AsyncStorage.getItem(BUDGETS_KEY);
    return json ? { ...DEFAULT_BUDGETS, ...JSON.parse(json) } : DEFAULT_BUDGETS;
  } catch (e) {
    console.warn('Could not load budgets', e);
    return DEFAULT_BUDGETS;
  }
}

export async function saveBudgets(budgets: Budgets): Promise<void> {
  try {
    await AsyncStorage.setItem(BUDGETS_KEY, JSON.stringify(budgets));
  } catch (e) {
    console.warn('Could not save budgets', e);
  }
}
