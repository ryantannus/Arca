// Shared data for every screen: expenses + budgets, loaded from and saved to storage.
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Budgets, Category, DEFAULT_BUDGETS, Expense } from './types';
import { loadBudgets, loadExpenses, saveBudgets, saveExpenses } from './storage';

type BudgetContextValue = {
  expenses: Expense[];
  budgets: Budgets;
  addExpense: (expense: Omit<Expense, 'id' | 'date'>) => void;
  deleteExpense: (id: string) => void;
  restoreExpense: (expense: Expense) => void;
  setBudget: (category: Category, amount: number) => void;
  spentThisMonth: (category?: Category) => number;
};

const BudgetContext = createContext<BudgetContextValue | null>(null);

export function BudgetProvider({ children }: { children: React.ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budgets, setBudgets] = useState<Budgets>(DEFAULT_BUDGETS);
  const [loaded, setLoaded] = useState(false);

  // Load saved data once when the app opens
  useEffect(() => {
    Promise.all([loadExpenses(), loadBudgets()]).then(([savedExpenses, savedBudgets]) => {
      setExpenses(savedExpenses);
      setBudgets(savedBudgets);
      setLoaded(true);
    });
  }, []);

  // Save whenever data changes (only after the first load, so we never overwrite with empty data)
  useEffect(() => {
    if (loaded) saveExpenses(expenses);
  }, [expenses, loaded]);
  useEffect(() => {
    if (loaded) saveBudgets(budgets);
  }, [budgets, loaded]);

  const addExpense: BudgetContextValue['addExpense'] = (expense) => {
    const newExpense: Expense = { ...expense, id: Date.now().toString(), date: new Date().toISOString() };
    setExpenses((prev) => [newExpense, ...prev]);
  };

  const deleteExpense = (id: string) => setExpenses((prev) => prev.filter((e) => e.id !== id));

  // Put a deleted expense back (for "Undo"), keeping newest first
  const restoreExpense = (expense: Expense) =>
    setExpenses((prev) => [...prev, expense].sort((a, b) => b.date.localeCompare(a.date)));

  const setBudget = (category: Category, amount: number) =>
    setBudgets((prev) => ({ ...prev, [category]: amount }));

  // Only counts this month, so rooms "tidy up" automatically when a new month starts
  const spentThisMonth = (category?: Category) => {
    const now = new Date();
    return expenses
      .filter((e) => {
        const d = new Date(e.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .filter((e) => !category || e.category === category)
      .reduce((sum, e) => sum + e.amount, 0);
  };

  return (
    <BudgetContext.Provider value={{ expenses, budgets, addExpense, deleteExpense, restoreExpense, setBudget, spentThisMonth }}>
      {children}
    </BudgetContext.Provider>
  );
}

export function useBudget() {
  const ctx = useContext(BudgetContext);
  if (!ctx) throw new Error('useBudget must be used inside BudgetProvider');
  return ctx;
}
