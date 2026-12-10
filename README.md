# Duskdrop — быстрый обмен кодом

Сервис мгновенного обмена фрагментами кода: короткие ссылки, подсветка синтаксиса (14 языков, 4 темы), автоматическое истечение срока жизни ссылок, одноразовые ссылки «сжечь после чтения», выделение строк, форки и лента публичных сниппетов.

**Стек:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · PostgreSQL · Drizzle ORM · highlight.js

---

## Быстрый старт локально (VS Code)

### 1. Требования
- **Node.js 20+** — https://nodejs.org (ставьте LTS-версию)
- **Git** — https://git-scm.com
- **PostgreSQL** — любой из вариантов ниже

### 2. Установка зависимостей
Откройте папку проекта в VS Code, затем в терминале:
```bash
npm install
```

### 3. База данных — выберите ОДИН вариант

**Вариант A. Облачная Neon (проще всего, бесплатно, ничего ставить не нужно)**
1. Зарегистрируйтесь на https://neon.tech и создайте проект
2. Скопируйте Connection String (вида `postgresql://user:pass@ep-....neon.tech/dbname?sslmode=require`)
3. Создайте в корне проекта файл `.env`:
   ```
   DATABASE_URL=postgresql://...ваша-строка-neon...
   ```
4. В `drizzle.config.json` замените значение `url` на эту же строку (нужно один раз — для создания таблиц)

**Вариант B. Локальный PostgreSQL через Docker**
```bash
docker run --name snip-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=app_db -p 5432:5432 -d postgres:16
```
`.env` (совпадает с настройками по умолчанию, `drizzle.config.json` менять не нужно):
```
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db
```

**Вариант C. Установленный на компьютер PostgreSQL** — создайте базу `app_db` и пропишите свою строку подключения в `.env` и `drizzle.config.json`.

### 4. Создание таблиц в базе
```bash
npx drizzle-kit push
```

### 5. Запуск
```bash
npm run dev
```
Откройте http://localhost:3000

---

## Деплой в интернет

### Вариант 1: Vercel + Neon (рекомендуется, бесплатно)
1. Залейте проект на GitHub (`.env` уже добавлен в `.gitignore` — не коммитьте его!)
2. https://vercel.com → **Add New → Project** → импортируйте репозиторий
3. В разделе **Environment Variables** добавьте `DATABASE_URL` = строка подключения Neon
4. Нажмите **Deploy**
5. Создайте таблицы в боевой базе (один раз): локально подставьте боевой `DATABASE_URL` в `drizzle.config.json` и выполните `npx drizzle-kit push`

### Вариант 2: Railway (ещё проще — база и приложение в одном месте)
1. https://railway.app → **New Project → Deploy from GitHub repo**
2. **+ Add Service → Database → PostgreSQL**
3. В сервисе приложения откройте **Variables** и добавьте `DATABASE_URL` (можно через Reference на переменную базы)
4. Создайте таблицы: `npx drizzle-kit push` с боевым URL

### Вариант 3: Render
1. https://render.com → **New → Web Service** → подключите GitHub-репозиторий
2. Build Command: `npm install && npm run build`, Start Command: `npm run start`
3. **New → PostgreSQL** → скопируйте External Database URL в env `DATABASE_URL`
4. Создайте таблицы: `npx drizzle-kit push` с боевым URL

### Вариант 4: Свой VPS (Timeweb / Selectel и т.п.)
```bash
git clone <ваш-репозиторий> && cd snip
npm ci && npm run build
# pm2 start "npm run start" --name snip   + nginx как reverse-proxy
```

---

## Полезные команды

| Команда | Назначение |
|---|---|
| `npm run dev` | запуск dev-сервера с hot-reload |
| `npm run build` | продакшн-сборка |
| `npm run start` | запуск продакшн-сборки |
| `npx drizzle-kit push` | применить схему таблиц к базе |
| `npx drizzle-kit studio` | визуальный браузер базы данных |

## Если остаётесь на Ruby/Sinatra
Обновлённые `views/layout.erb`, `views/new.erb`, `views/show.erb` и `app.rb` лежат за кнопкой **«Шаблоны Sinatra»** в шапке сайта — копируются в один клик.
