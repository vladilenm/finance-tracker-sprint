export type TransactionType = "income" | "expense"

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  categoryId: string
  date: string
  comment?: string
}

export interface Category {
  id: string
  name: string
  type: TransactionType
}
