# ShopTolochna — e-commerce на Next.js

Полноценный локальный магазин одежды с каталогом, корзиной, checkout через Stripe, личным кабинетом и админкой.

## Стек
- Next.js 14 (App Router) + TypeScript
- TailwindCSS
- PostgreSQL + Prisma
- NextAuth (Credentials + Google опционально)
- Stripe Checkout

## Быстрый старт

1. Установите зависимости:
```bash
npm install
```

2. Поднимите PostgreSQL локально (пример через Docker):
```bash
docker run --name shop-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=shop_tolochna -p 5432:5432 -d postgres:16
```

3. Создайте `.env` из шаблона:
```bash
cp .env.example .env
```

4. Примените миграции:
```bash
npm run db:migrate
```

5. Заполните базу seed-данными:
```bash
npm run db:seed
```

6. Запуск dev:
```bash
npm run dev
```

Откройте http://localhost:3000

## Команды
- `npm run dev` — dev сервер
- `npm run build` — production build
- `npm run db:migrate` — миграции Prisma
- `npm run db:seed` — заполнение демо-данными

## Демо-аккаунты
- Admin: `admin@shop.local / admin12345`

## Stripe webhook (dev)
1. Установите Stripe CLI.
2. Запустите:
```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```
3. Скопируйте `whsec_...` в `STRIPE_WEBHOOK_SECRET`.

## Хранение изображений
Сейчас используется локально/внешние URL. Для перехода на S3/Cloudinary:
- храните внешний URL в `ProductImage.url`
- добавьте upload endpoint с S3/Cloudinary SDK

## Что реализовано
- Главная (баннер, категории, хиты)
- Каталог (фильтры, сортировка, пагинация)
- Товар (галерея, описание, варианты, остатки, add-to-cart)
- Корзина (список, сумма, доставка)
- Checkout + Stripe + создание заказа
- Success/Cancel страницы
- Личный кабинет (мои заказы)
- Админка (разделы товаров, категорий, заказов + create API)
