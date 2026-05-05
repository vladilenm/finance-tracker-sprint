import { useCallback, useSyncExternalStore } from "react"
import type { Category, Transaction, TransactionType } from "../types"
import { getCategories, getTransactions, saveCategories, saveTransactions } from "./data"

let categories = getCategories()
let transactions = getTransactions()
let listeners: (() => void)[] = []

function emit() {
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.push(listener)
  return () => {
    listeners = listeners.filter((l) => l !== listener)
  }
}

export function useCategories() {
  const cats = useSyncExternalStore(subscribe, () => categories)

  const addCategory = useCallback((name: string, type: TransactionType) => {
    const cat: Category = { id: crypto.randomUUID(), name, type }
    categories = [...categories, cat]
    saveCategories(categories)
    emit()
  }, [])

  const updateCategory = useCallback((id: string, name: string) => {
    categories = categories.map((c) => (c.id === id ? { ...c, name } : c))
    saveCategories(categories)
    emit()
  }, [])

  const deleteCategory = useCallback((id: string) => {
    categories = categories.filter((c) => c.id !== id)
    saveCategories(categories)
    emit()
  }, [])

  return { categories: cats, addCategory, updateCategory, deleteCategory }
}

export function useTransactions() {
  const txs = useSyncExternalStore(subscribe, () => transactions)

  const addTransaction = useCallback(
    (data: Omit<Transaction, "id">) => {
      const tx: Transaction = { ...data, id: crypto.randomUUID() }
      transactions = [tx, ...transactions]
      saveTransactions(transactions)
      emit()
    },
    [],
  )

  const deleteTransaction = useCallback((id: string) => {
    transactions = transactions.filter((t) => t.id !== id)
    saveTransactions(transactions)
    emit()
  }, [])

  return { transactions: txs, addTransaction, deleteTransaction }
}

export function reloadFromStorage() {
  categories = getCategories()
  transactions = getTransactions()
  emit()
}
