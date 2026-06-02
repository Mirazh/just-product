# Vitrine — AI Product Page Generator

MVP SaaS для продавцов из Instagram и хендмейд-мастеров: за пару минут создаётся
красивая мобильная страница одного товара, которую можно отправить покупателю
ссылкой в Direct, WhatsApp или Telegram.

Это **не** магазин: нет корзины, оплаты и склада — только генератор красивой
ссылки на товар.

## Стек

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** + **shadcn/ui** (на Base UI) + **lucide-react** + **framer-motion**
- **Supabase** — auth (email/password), Postgres, Storage (фото товаров)
- **Vercel AI SDK** (`ai` + `@ai-sdk/openai`) — генерация текста, со сменным провайдером
- **react-hook-form** + **zod** — формы и валидация
- **sonner** — тосты

Интерфейс на русском; структура i18n (`src/lib/i18n`) позволяет добавить другие
языки. Дизайн mobile-first, премиальный boutique-стиль.

## Быстрый старт

```bash
npm install
cp .env.local.example .env.local   # затем заполните переменные (см. ниже)
npm run dev
```

Откройте http://localhost:3000.

> Лендинг `/` и демо публичной страницы `/demo` работают **без всякой
> настройки** — можно сразу оценить дизайн. Для входа, кабинета и реальных
> страниц товаров нужен настроенный Supabase (ниже).

## Настройка Supabase

1. Создайте проект на [supabase.com](https://supabase.com) (бесплатного тарифа достаточно; хорошо работает с Vercel).
2. **SQL Editor** → вставьте и выполните содержимое `supabase/migrations/0001_init.sql`.
   Это создаст таблицы (`profiles`, `products`, `product_images`), RLS-политики,
   триггеры (профиль при регистрации, `updated_at`) и публичный Storage-бакет
   `product-images` с политиками загрузки.
3. **Project Settings → API** → скопируйте `Project URL` и `anon public` ключ в `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   ```
4. (Опционально, для удобной разработки) **Authentication → Providers → Email** →
   отключите «Confirm email», чтобы после регистрации сразу появлялась сессия.
   Если оставить включённым — после регистрации придёт письмо, а ссылка ведёт на
   `/auth/callback`.

## Генерация текста карточки

Кнопка «Сгенерировать текст» использует OpenAI API, если в `.env.local` задан ключ.

```
OPENAI_API_KEY=sk-...
# OPENAI_MODEL=gpt-4o-mini            # по умолчанию gpt-4o-mini
# OPENAI_BASE_URL=https://api.openai.com/v1   # любой OpenAI-совместимый endpoint
```

`OPENAI_BASE_URL` позволяет выбрать совместимый сервис.

Для разработки на своём компьютере можно использовать Codex через вход в
ChatGPT. Выполните `codex login status` в терминале и при необходимости
войдите командой `codex login`. Оставьте `OPENAI_API_KEY` пустым, добавьте
`LOCAL_CODEX_ENABLED=true` в `.env.local` и перезапустите `npm run dev`.
Если dev-сервер не находит CLI, задайте `LOCAL_CODEX_BIN` равным полному пути
из `command -v codex`. Для выбора модели укажите в `LOCAL_CODEX_MODEL` её
имя из меню `/model` в Codex. Без этой переменной используется модель CLI
по умолчанию. Пользовательский `config.toml` при генерации карточек не загружается.

После нажатия кнопки появится «Текст сгенерирован через Codex». CLI запускается
локально и отправляет данные о товаре модели OpenAI через ваш аккаунт ChatGPT.
Если выбранный генератор недоступен, приложение соберёт текст по шаблону.
В production используются OpenAI API или шаблон.

## Команды

| Команда | Действие |
| --- | --- |
| `npm run dev` | Дев-сервер с hot reload |
| `npm run build` | Прод-сборка |
| `npm run start` | Запуск собранного приложения |
| `npm run lint` | ESLint |
| `npm run type-check` | Проверка типов (`tsc --noEmit`) |

## Структура

```
src/
├─ app/
│  ├─ page.tsx                       # лендинг
│  ├─ demo/                          # статическое демо публичной страницы
│  ├─ sign-in, sign-up               # авторизация
│  ├─ auth/callback                  # подтверждение email
│  ├─ dashboard/                     # кабинет: список, create, products/[id]/edit
│  └─ p/[slug]/                      # ПУБЛИЧНАЯ страница товара
├─ components/
│  ├─ ui/                            # shadcn/ui
│  ├─ landing/                       # секции лендинга
│  ├─ product/                       # ProductPageView + carousel/share/contact
│  ├─ dashboard/                     # карточки, форма, загрузчик фото, удаление
│  └─ auth/                          # форма входа/регистрации
├─ lib/
│  ├─ supabase/                      # клиенты (server/client/proxy) + storage
│  ├─ ai/                            # zod-схема, промпт, генерация + fallback
│  ├─ validations/                   # zod-схемы форм
│  ├─ i18n/                          # ru (активный) + en (заготовка)
│  ├─ data/products.ts               # серверные выборки
│  └─ slug.ts, contact.ts, site.ts, constants.ts
├─ server/actions/                   # server actions: auth, products (CRUD), generate
├─ types/                            # типы БД и приложения
└─ proxy.ts                          # обновление сессии Supabase + guard /dashboard
```

## Поток для продавца

Регистрация → создание товара (фото + детали) → «Сгенерировать текст» →
«Опубликовать» → копирование публичной ссылки → отправка покупателю →
покупатель открывает `/p/<slug>` и жмёт «Написать продавцу».

## Деплой на Vercel

1. Импортируйте репозиторий в Vercel.
2. Добавьте те же переменные окружения (включая `NEXT_PUBLIC_SITE_URL` с вашим доменом).
3. В Supabase добавьте домен в **Authentication → URL Configuration** (Redirect URLs:
   `https://<домен>/auth/callback`).

## Намеренно не реализовано (вне рамок MVP)

Корзина, оплата товара, склад, мультишаблоны, кастомные домены, аналитика,
подписки, интеграция с Instagram API. Блок тарифов на лендинге — только UI.
