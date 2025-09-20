# Firebase Admin SDK Setup

## Переменные окружения

Добавьте следующие переменные в ваш `.env.local` файл:

```env
# Firebase Admin SDK Configuration
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n"
FIREBASE_PROJECT_ID="crm-rent-6beb0"
FIREBASE_CLIENT_EMAIL="firebase-adminsdk-p2mvc@crm-rent-6beb0.iam.gserviceaccount.com"
```

## Как получить приватный ключ

1. Откройте файл `crm-rent-6beb0-firebase-adminsdk-p2mvc-9c85da67ff.json`
2. Скопируйте значение поля `private_key`
3. Замените `\n` на реальные переносы строк
4. Добавьте в `.env.local` как `FIREBASE_PRIVATE_KEY`

## Пример правильного формата

```env
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----
MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC...
...ваш приватный ключ...
-----END PRIVATE KEY-----
"
```

## Установка зависимостей

```bash
npm install firebase-admin
```

## Проверка работы

1. Запустите проект: `npm run dev`
2. Перейдите на страницу тестирования: `http://localhost:3000/test-api`
3. Нажмите "Test Get Bikes API"
4. Проверьте консоль браузера и сервера

## Безопасность

- Никогда не коммитьте файл с приватным ключом в Git
- Используйте переменные окружения для хранения секретов
- В продакшене используйте безопасные способы хранения ключей

## Структура коллекции

API ожидает коллекцию `bikesprice` в Firestore со следующей структурой:

```javascript
{
  name: "Honda PCX 150",
  model: "PCX 150",
  brand: "Honda",
  pricePerDay: 800,
  currency: "THB",
  available: true,
  // ... другие поля
}
```

