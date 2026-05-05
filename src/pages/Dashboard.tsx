import { useMemo, useState } from "react"
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  XAxis, YAxis, CartesianGrid,
  BarChart, Bar, Legend,
} from "recharts"
import { useCategories, useTransactions } from "../store/useStore"
import { exportData, importData } from "../store/data"
import { reloadFromStorage } from "../store/useStore"
import TransactionModal from "../components/TransactionModal"
import type { TransactionType } from "../types"

const COLORS = [
  "#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6",
  "#ec4899", "#06b6d4", "#84cc16", "#f97316", "#6366f1",
]

const MONTHS_RU = ["Янв", "Фев", "Мар", "Апр", "Май", "Июн", "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек"]

export default function Dashboard() {
  const { categories } = useCategories()
  const { transactions, addTransaction, deleteTransaction } = useTransactions()
  const [showModal, setShowModal] = useState(false)
  const [filterType, setFilterType] = useState<TransactionType | "all">("all")
  const [filterCategory, setFilterCategory] = useState("")
  const [filterMonth, setFilterMonth] = useState("")

  const catMap = useMemo(() => {
    const m = new Map<string, string>()
    categories.forEach((c) => m.set(c.id, c.name))
    return m
  }, [categories])

  const now = new Date()
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`

  const stats = useMemo(() => {
    let income = 0
    let expense = 0
    transactions.forEach((t) => {
      if (t.date.startsWith(currentMonth)) {
        if (t.type === "income") income += t.amount
        else expense += t.amount
      }
    })
    const totalIncome = transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0)
    const totalExpense = transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0)
    return { income, expense, balance: totalIncome - totalExpense }
  }, [transactions, currentMonth])

  const pieData = useMemo(() => {
    const map = new Map<string, number>()
    transactions.forEach((t) => {
      if (t.type === "expense") {
        map.set(t.categoryId, (map.get(t.categoryId) || 0) + t.amount)
      }
    })
    return Array.from(map.entries()).map(([id, value]) => ({
      name: catMap.get(id) || id,
      value,
    }))
  }, [transactions, catMap])

  const pieDataIncome = useMemo(() => {
    const map = new Map<string, number>()
    transactions.forEach((t) => {
      if (t.type === "income") {
        map.set(t.categoryId, (map.get(t.categoryId) || 0) + t.amount)
      }
    })
    return Array.from(map.entries()).map(([id, value]) => ({
      name: catMap.get(id) || id,
      value,
    }))
  }, [transactions, catMap])

  const monthlyData = useMemo(() => {
    const map = new Map<string, { income: number; expense: number }>()
    transactions.forEach((t) => {
      const m = t.date.slice(0, 7)
      const entry = map.get(m) || { income: 0, expense: 0 }
      entry[t.type] += t.amount
      map.set(m, entry)
    })
    const sorted = Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]))
    let balance = 0
    return sorted.map(([month, data]) => {
      balance += data.income - data.expense
      const [y, m] = month.split("-")
      return {
        month: `${MONTHS_RU[parseInt(m) - 1]} ${y.slice(2)}`,
        ...data,
        balance,
      }
    })
  }, [transactions])

  const filteredTx = useMemo(() => {
    return transactions.filter((t) => {
      if (filterType !== "all" && t.type !== filterType) return false
      if (filterCategory && t.categoryId !== filterCategory) return false
      if (filterMonth && !t.date.startsWith(filterMonth)) return false
      return true
    })
  }, [transactions, filterType, filterCategory, filterMonth])

  const availableMonths = useMemo(() => {
    const set = new Set<string>()
    transactions.forEach((t) => set.add(t.date.slice(0, 7)))
    return Array.from(set).sort().reverse()
  }, [transactions])

  function handleExport() {
    const blob = new Blob([exportData()], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "finance-data.json"
    a.click()
    URL.revokeObjectURL(url)
  }

  function handleImport() {
    const input = document.createElement("input")
    input.type = "file"
    input.accept = ".json"
    input.onchange = () => {
      const file = input.files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = () => {
        try {
          importData(reader.result as string)
          reloadFromStorage()
        } catch {
          alert("Ошибка при импорте данных")
        }
      }
      reader.readAsText(file)
    }
    input.click()
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400">Баланс</p>
          <p className={`text-2xl font-bold ${stats.balance >= 0 ? "text-blue-600 dark:text-blue-400" : "text-red-600 dark:text-red-400"}`}>
            {stats.balance.toLocaleString("ru-RU")} ₽
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400">Доходы (мес.)</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.income.toLocaleString("ru-RU")} ₽</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400">Расходы (мес.)</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400">{stats.expense.toLocaleString("ru-RU")} ₽</p>
        </div>
      </div>

      {/* Charts */}
      {transactions.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">Расходы по категориям</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="45%" outerRadius={70}>
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `${Number(v).toLocaleString("ru-RU")} ₽`} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">Доходы по категориям</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={pieDataIncome} dataKey="value" nameKey="name" cx="50%" cy="45%" outerRadius={70}>
                  {pieDataIncome.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `${Number(v).toLocaleString("ru-RU")} ₽`} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">Доходы vs Расходы</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => `${Number(v).toLocaleString("ru-RU")} ₽`} />
                <Legend />
                <Bar dataKey="income" fill="#10b981" name="Доходы" />
                <Bar dataKey="expense" fill="#ef4444" name="Расходы" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          + Добавить транзакцию
        </button>
        <button onClick={handleExport} className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
          Экспорт
        </button>
        <button onClick={handleImport} className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
          Импорт
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as TransactionType | "all")}
          className="border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">Все типы</option>
          <option value="income">Доходы</option>
          <option value="expense">Расходы</option>
        </select>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Все категории</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.type === "income" ? "доход" : "расход"})
            </option>
          ))}
        </select>
        <select
          value={filterMonth}
          onChange={(e) => setFilterMonth(e.target.value)}
          className="border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Все месяцы</option>
          {availableMonths.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>

      {/* Transaction list */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700">
        {filteredTx.length === 0 ? (
          <p className="p-6 text-center text-gray-400 text-sm">Нет транзакций</p>
        ) : (
          filteredTx.map((t) => (
            <div key={t.id} className="flex items-center justify-between px-5 py-3">
              <div className="flex flex-col">
                <span className="text-sm font-medium text-gray-800 dark:text-gray-200">
                  {catMap.get(t.categoryId) || "—"}
                </span>
                <span className="text-xs text-gray-400 dark:text-gray-500">
                  {t.date}{t.comment ? ` · ${t.comment}` : ""}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-sm font-semibold ${t.type === "income" ? "text-green-600" : "text-red-600"}`}>
                  {t.type === "income" ? "+" : "−"}{t.amount.toLocaleString("ru-RU")} ₽
                </span>
                <button
                  onClick={() => deleteTransaction(t.id)}
                  className="text-gray-300 hover:text-red-500 transition-colors text-lg leading-none"
                  title="Удалить"
                >
                  &times;
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <TransactionModal
          categories={categories}
          onSubmit={addTransaction}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  )
}
