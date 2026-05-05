import type { Category, Transaction } from "../types"

const TRANSACTIONS_KEY = "finance_transactions"
const CATEGORIES_KEY = "finance_categories"

const DEFAULT_CATEGORIES: Category[] = [
  { id: "exp-food", name: "Еда", type: "expense" },
  { id: "exp-transport", name: "Транспорт", type: "expense" },
  { id: "exp-housing", name: "Жильё", type: "expense" },
  { id: "exp-entertainment", name: "Развлечения", type: "expense" },
  { id: "exp-health", name: "Здоровье", type: "expense" },
  { id: "exp-clothes", name: "Одежда", type: "expense" },
  { id: "exp-other", name: "Прочее", type: "expense" },
  { id: "inc-salary", name: "Зарплата", type: "income" },
  { id: "inc-freelance", name: "Фриланс", type: "income" },
  { id: "inc-invest", name: "Инвестиции", type: "income" },
  { id: "inc-other", name: "Прочее", type: "income" },
]

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function write<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function getCategories(): Category[] {
  const stored = read<Category[] | null>(CATEGORIES_KEY, null)
  if (!stored) {
    write(CATEGORIES_KEY, DEFAULT_CATEGORIES)
    return DEFAULT_CATEGORIES
  }
  return stored
}

export function saveCategories(categories: Category[]) {
  write(CATEGORIES_KEY, categories)
}

export function getTransactions(): Transaction[] {
  return read<Transaction[]>(TRANSACTIONS_KEY, [])
}

export function saveTransactions(transactions: Transaction[]) {
  write(TRANSACTIONS_KEY, transactions)
}

export function exportData(): string {
  return JSON.stringify({
    categories: getCategories(),
    transactions: getTransactions(),
  }, null, 2)
}

export function importData(json: string) {
  const data = JSON.parse(json)
  if (data.categories) saveCategories(data.categories)
  if (data.transactions) saveTransactions(data.transactions)
}
