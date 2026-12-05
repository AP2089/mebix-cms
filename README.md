# Mebix CMS

Админка каталога: товары, категории, заказы, сообщения, конструктор.

## Стек

- Nuxt 4 (SPA, `ssr: false`)
- Vue 3 Composition API
- Pinia
- Tailwind CSS 4

## Порт

`3001`

## Переменные окружения

Файл `.env`:

| Переменная | Описание |
|---|---|
| `HOST` | Хост сервера (`0.0.0.0` в Docker) |
| `PORT` | Порт приложения |
| `NUXT_PUBLIC_API_BASE` | Базовый URL API (`http://localhost:4000/api`) |

## Разделы

- Дашборд
- Товары (CRUD, публикация / архив)
- Категории
- Заказы (смена статуса)
- Сообщения с формы контактов
- Конструктор (типы и опции)

## Логин

- URL: http://localhost:3001/login
- `admin@mebix.local` / `Admin123!`

## Локальный запуск

Нужен запущенный backend на `:4000`.

```bash
npm install
npm run dev
```

## Docker

Из корня workspace:

```bash
docker compose up -d --build cms
```
