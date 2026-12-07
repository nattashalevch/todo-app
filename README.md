# Итоговая работа: Список дел (Todo App)

**Автор:** Левченкова Наталья (логин Moodle: `nata_levch`)
**Ссылка на приложение:** https://todo-app-9q51.onrender.com
**Стек:** Node.js (v24), Express, PostgreSQL (Supabase), хостинг Render.

## 1. Анализ размещения баз данных и приложения

Для выполнения задания были рассмотрены три варианта размещения:

| Вариант | СУБД | Тариф | Ограничения | Проверка (дата) | Источник |
|---|---|---|---|---|---|
| **Helios (ИТМО)** | PostgreSQL | Бесплатно для студентов | Нет публичного HTTPS, нет среды Node.js, закрыты внешние порты | Доступ по SSH есть, развертывание невозможно (07.12.2026) | Инструкция факультета |
| **MongoDB Atlas** | MongoDB | Постоянный бесплатный (512 МБ) | Требует настройки IP-доступа, нет прямого HTTPS для Node.js | Доступен (07.12.2026) | mongodb.com/pricing |
| **Supabase + Render** | PostgreSQL | Постоянный бесплатный (500 МБ) | Засыпание сервиса Render через 15 мин | Выбрано и проверено (07.12.2026) | supabase.com, render.com |

**Обоснование выбора:** Связка Supabase (база данных) и Render (хостинг) выбрана из-за простоты развертывания, наличия бесплатного HTTPS из коробки и поддержки Node.js. Helios не подходит, так как предоставляет только SSH-доступ и не позволяет запустить веб-сервер с внешним доступом.

## 2. Структура приложения и схема данных

Приложение разделено на слои: `server.js` (маршрутизация), `db.js` (запросы к БД), `config.js` (переменные окружения) и `public/` (фронтенд). 

Таблица `tasks` в PostgreSQL сопоставляется с API следующим образом:
- `id` (UUID) -> `id`
- `owner_login` -> `ownerLogin`
- `title` -> `title`
- `done` -> `done`
- `run_id` -> `runId`
- `created_at` (TIMESTAMPTZ) -> `createdAt` (ISO 8601 UTC)

## 3. Инструкция по запуску

Для локального запуска выполните:

```bash
git clone https://github.com/nattashalevch/todo-app.git
cd todo-app
npm install
cp .env.example .env
# Заполните .env (OWNER_LOGIN, OWNER_FULL_NAME, API_TOKEN, DATABASE_URL)
psql "$DATABASE_URL" -f migrations/001_init.sql
npm start
