import { useState } from "react"
import { useCategories } from "../store/useStore"
import type { TransactionType } from "../types"

export default function Categories() {
  const { categories, addCategory, updateCategory, deleteCategory } = useCategories()
  const [newName, setNewName] = useState("")
  const [newType, setNewType] = useState<TransactionType>("expense")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState("")

  function handleAdd() {
    if (!newName.trim()) return
    addCategory(newName.trim(), newType)
    setNewName("")
  }

  function startEdit(id: string, name: string) {
    setEditingId(id)
    setEditName(name)
  }

  function saveEdit(id: string) {
    if (editName.trim()) {
      updateCategory(id, editName.trim())
    }
    setEditingId(null)
  }

  const expenseCategories = categories.filter((c) => c.type === "expense")
  const incomeCategories = categories.filter((c) => c.type === "income")

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Категории</h1>

      {/* Add form */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 flex flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Название</label>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="Новая категория"
            className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Тип</label>
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value as TransactionType)}
            className="border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="expense">Расход</option>
            <option value="income">Доход</option>
          </select>
        </div>
        <button
          onClick={handleAdd}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          Добавить
        </button>
      </div>

      {/* Category lists */}
      {[
        { title: "Расходы", items: expenseCategories, color: "red" },
        { title: "Доходы", items: incomeCategories, color: "green" },
      ].map(({ title, items, color }) => (
        <div key={title}>
          <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-2">{title}</h2>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700">
            {items.length === 0 ? (
              <p className="p-4 text-center text-gray-400 text-sm">Нет категорий</p>
            ) : (
              items.map((cat) => (
                <div key={cat.id} className="flex items-center justify-between px-5 py-3">
                  {editingId === cat.id ? (
                    <input
                      autoFocus
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveEdit(cat.id)
                        if (e.key === "Escape") setEditingId(null)
                      }}
                      onBlur={() => saveEdit(cat.id)}
                      className="border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 rounded px-2 py-1 text-sm flex-1 mr-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <span className="text-sm text-gray-800 dark:text-gray-200">{cat.name}</span>
                  )}
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full bg-${color}-100 text-${color}-600`}>
                      {cat.type === "income" ? "доход" : "расход"}
                    </span>
                    {editingId !== cat.id && (
                      <button
                        onClick={() => startEdit(cat.id, cat.name)}
                        className="text-xs text-gray-400 hover:text-blue-600 transition-colors"
                      >
                        Изм.
                      </button>
                    )}
                    <button
                      onClick={() => deleteCategory(cat.id)}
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
        </div>
      ))}
    </div>
  )
}
