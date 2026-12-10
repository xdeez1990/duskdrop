# Развертывание Duskdrop на Cloudflare Pages

## Предварительные требования

- Учетная запись Cloudflare
- Проект на GitHub
- Установленный [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/)

## Шаги развертывания

### 1. Настройка базы данных D1

1. Создайте базу данных D1:
   ```bash
   npx wrangler d1 create duskdrop
   ```

2. Скопируйте ID базы данных из вывода команды

### 2. Настройка переменных окружения

Создайте файл `.env.production` в корне проекта:

```env
DATABASE_URL="D1_DATABASE_URL"
NEXT_PUBLIC_APP_URL=https://your-domain.pages.dev
```

Замените `D1_DATABASE_URL` на ваш ID базы данных из шага 1.

### 3. Настройка Wrangler

Обновите `wrangler.toml`:

```toml
name = "duskdrop"
compatibility_date = "2024-12-07"

[env.production]
vars = { DATABASE_URL = "D1_DATABASE_URL" }

[[env.production.d1_databases]]
binding = "DB"
database_name = "duskdrop"
database_id = "your-database-id"
```

### 4. Настройка Cloudflare Pages

1. Перейдите в [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. Раздел Pages → Create project
3. Подключите ваш GitHub репозиторий
4. Выберите "Framework preset" → "Next.js"
5. В настройках добавьте переменные окружения:
   - `DATABASE_URL` - ваш ID базы данных D1
   - `NEXT_PUBLIC_APP_URL` - URL вашего приложения

### 5. Запуск миграций

1. Установите зависимости:
   ```bash
   npm install
   ```

2. Создайте локальную базу для тестирования:
   ```bash
   npm run db:generate
   npm run db:migrate
   ```

3. Для продакшена создайте миграции вручную через Wrangler:
   ```bash
   npx wrangler d1 execute duskdrop --file=./migrations/0000_initial_schema.sql
   ```

### 6. Загрузка начальных данных

Добавьте несколько тестовых сниппетов через API или вручную в базе данных.

### 7. Развертывание

1. Зафиксируйте все изменения в Git:
   ```bash
   git add .
   git commit -m "Prepare for Cloudflare Pages deployment"
   git push origin main
   ```

2. Cloudflare Pages автоматически развернет ваше приложение

## Проверка после развертывания

1. Проверьте доступность главной страницы
2. Проверьте API статистики: `/api/stats`
3. Попробуйте создать сниппет
4. Проверьте работу страниц пользователей и статистики

## Трабшooting

### Проблемы с базой данных

Если возникают ошибки с D1:

1. Проверьте правильность ID базы данных
2. Убедитесь, что миграции выполнены
3. Проверьте права доступа к базе данных

### Проблемы с TypeScript

Если возникают ошибки типов:

1. Убедитесь, что установлены все зависимости
2. Проверьте конфигурацию tsconfig.json
3. Запустите `npm run typecheck`

### Производительность

Для улучшения производительности:

1. Используйте кэширование на уровне Cloudflare
2. Оптимизируйте запросы к базе данных
3. Используйте CDN для статики

## Обновление

Для обновления приложения:

1. Внесите изменения в код
2. Зафиксируйте и отправьте изменения в Git
3. Cloudflare Pages автоматически выполнит развертывание