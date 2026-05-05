# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.
Всегда отвечай на русском.

## Project Overview

Personal Finance Tracker — приложение для визуализации личных доходов и расходов с категоризацией и графиками.

## Tech Stack

- React + Vite
- TypeScript
- Tailwind CSS
- Recharts (графики)
- localStorage (хранение данных)

## Development Commands

```bash
npm install          # установка зависимостей
npm run dev          # запуск dev-сервера
npm run build        # production-сборка
npm run preview      # предпросмотр production-сборки
npm run lint         # линтинг
```

## Architecture

- Две страницы: `/` (дашборд) и `/categories` (управление категориями)
- Данные хранятся в localStorage
- Модель данных: `Transaction` (id, type, amount, categoryId, date, comment?) и `Category` (id, name, type)
- Типы транзакций: `"income"` | `"expense"`
- Предустановленные категории расходов и доходов определены в спецификации (SPEC.md)

## Key Decisions

- Нет бэкенда — все данные в localStorage
- Поддержка экспорта/импорта данных в JSON
- Графики через Recharts: круговая диаграмма, линейный и столбчатый графики
