# SEO Оптимизация для динамических страниц

## ✅ Что было сделано

### Обновленные страницы:
- ✅ `src/pages/car/[id].js` - страницы автомобилей
- ✅ `src/pages/scooters/[id].js` - страницы скутеров
- ⚠️ `src/pages/scooter/[id].js` - НЕ трогали (не должна индексироваться)

---

## 🎯 Основные изменения

### 1. Серверная генерация мета-тегов

**Проблема ДО:**
- Title и description формировались на клиенте с использованием `language` из React контекста
- Поисковые роботы получали только серверный HTML без правильных мета-тегов
- Один и тот же title/description для обоих языков
- Плохая индексация в поисковиках

**Решение ПОСЛЕ:**
- Title и description формируются в `getStaticProps` на СЕРВЕРЕ
- Учитывается `locale` из Next.js i18n
- Разные title/description для каждого языка
- Поисковые роботы получают правильный HTML сразу

### 2. Генерация путей для ОБЕИХ локалей

**До:**
```js
const paths = cars.data.map((car) => ({
  params: { id: slug }
}));
// Генерировали только /car/toyota-fortuner-white
```

**После:**
```js
const locales = ['en', 'ru'];
const paths = cars.data.flatMap((car) => 
  locales.map((locale) => ({
    params: { id: slug },
    locale, // Добавили локаль
  }))
);
// Генерируем:
// - /ru/car/toyota-fortuner-white
// - /en/car/toyota-fortuner-white
```

### 3. Добавлены hreflang теги

Помогают поисковикам понять связь между языковыми версиями:

```html
<link rel="alternate" hrefLang="ru" href="https://yellow-rental.com/ru/car/toyota-fortuner-white" />
<link rel="alternate" hrefLang="en" href="https://yellow-rental.com/en/car/toyota-fortuner-white" />
<link rel="alternate" hrefLang="x-default" href="https://yellow-rental.com/ru/car/toyota-fortuner-white" />
```

### 4. Canonical URL

Указывает на основную версию страницы:

```html
<link rel="canonical" href="https://yellow-rental.com/ru/car/toyota-fortuner-white" />
```

### 5. Open Graph локализация

Добавлены теги для социальных сетей:

```html
<meta property="og:locale" content="ru_RU" />
<meta property="og:locale:alternate" content="en_US" />
```

---

## 📊 Структура SEO props

### getStaticProps возвращает:

```js
{
  props: {
    car: carDetails,              // Данные автомобиля
    seoTitle: pageTitle,          // Title с учетом локали
    seoDescription: description,  // Description с учетом локали
    locale: locale || 'ru',       // Текущая локаль
  },
  revalidate: 3600, // ISR - обновление каждые 60 минут
}
```

### Примеры title для разных локалей:

**Русский (ru):**
```
Toyota Fortuner, White - Аренда авто на Пхукете | Yellow Rental
```

**Английский (en):**
```
Toyota Fortuner, White - Car Rental in Phuket | Yellow Rental
```

### Примеры description:

**Русский:**
```
Арендуйте Toyota Fortuner на Пхукете. Лучшие цены, страховка, доставка.
```

**Английский:**
```
Rent Toyota Fortuner in Phuket. Best prices, insurance, delivery.
```

---

## 🔍 Как это работает?

### 1. Build Time (npm run build)

Next.js генерирует статические страницы для КАЖДОЙ комбинации:

```
✅ /ru/car/toyota-fortuner-white  → с русскими мета-тегами
✅ /en/car/toyota-fortuner-white  → с английскими мета-тегами
✅ /ru/scooters/honda-click-125i  → с русскими мета-тегами
✅ /en/scooters/honda-click-125i  → с английскими мета-тегами
```

### 2. Request Time (когда пользователь заходит)

1. Пользователь открывает `/ru/car/toyota-fortuner-white`
2. Next.js отдает **готовую** статическую HTML страницу
3. HTML уже содержит правильные title, description, hreflang
4. Поисковые роботы видят полный SEO-оптимизированный HTML

### 3. ISR (Incremental Static Regeneration)

- `revalidate: 3600` → обновление каждые 60 минут
- Если данные в Firebase изменились, страница перегенерируется
- Пользователи всегда видят актуальную информацию

---

## 🎨 Детальный пример

### car/[id].js - getStaticProps

```js
export async function getStaticProps({ params, locale }) {
  // ... получаем данные ...
  
  // Формируем title с учетом языка
  const pageTitle = locale === 'ru' 
    ? `${car.brand} ${car.model} - Аренда авто на Пхукете | Yellow Rental`
    : `${car.brand} ${car.model} - Car Rental in Phuket | Yellow Rental`;
  
  // Формируем description с учетом языка
  const rawDescription = locale === 'ru' ? car.descRus : car.descEng;
  const description = getTextBeforeHash(rawDescription).slice(0, 300);
  
  return {
    props: {
      car,
      seoTitle: pageTitle,        // ← Передаем готовые SEO данные
      seoDescription: description, // ← 
      locale,
    },
    revalidate: 3600,
  };
}
```

### Компонент использует props

```jsx
export default function EachCarPage({ 
  car, 
  seoTitle,         // ← Получаем из props
  seoDescription,   // ← Получаем из props
  locale: pageLocale 
}) {
  return (
    <div>
      <Head>
        <title>{seoTitle}</title>  {/* ← Используем серверные данные */}
        <meta name="description" content={seoDescription} />
        
        {/* hreflang для альтернативных языков */}
        <link rel="alternate" hrefLang="ru" href={`${siteUrl}/ru${currentPath}`} />
        <link rel="alternate" hrefLang="en" href={`${siteUrl}/en${currentPath}`} />
        
        {/* Canonical */}
        <link rel="canonical" href={`${siteUrl}/${pageLocale}${currentPath}`} />
        
        {/* Open Graph */}
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDescription} />
        <meta property="og:locale" content={pageLocale === 'ru' ? 'ru_RU' : 'en_US'} />
      </Head>
      
      {/* Контент страницы */}
    </div>
  );
}
```

---

## 📈 SEO Преимущества

### 1. Индексация

✅ **До:** Поисковики индексировали только одну версию  
✅ **После:** Каждый язык индексируется отдельно

### 2. Ранжирование

✅ **Русский Google/Yandex:** Видит русские title, description → лучше ранжирование  
✅ **Английский Google:** Видит английские title, description → лучше ранжирование

### 3. SERP (выдача поиска)

**Раньше в поиске:**
```
Toyota Fortuner | Yellow Rental
Описание на английском для всех пользователей
```

**Теперь в поиске:**

**Для русских пользователей:**
```
Toyota Fortuner - Аренда авто на Пхукете | Yellow Rental
Арендуйте Toyota Fortuner на Пхукете. Лучшие цены, страховка...
```

**Для английских пользователей:**
```
Toyota Fortuner - Car Rental in Phuket | Yellow Rental
Rent Toyota Fortuner in Phuket. Best prices, insurance...
```

### 4. Click-Through Rate (CTR)

- Релевантный язык → выше CTR
- Правильные ключевые слова → больше кликов
- Лучшие сниппеты → больше трафика

---

## 🛠️ Технические детали

### Функция getTextBeforeHash

Используется для очистки description от служебной информации:

```js
function getTextBeforeHash(text) {
  if (!text) return '';
  const hashIndex = text.indexOf('#');
  return hashIndex !== -1 ? text.substring(0, hashIndex).trim() : text;
}
```

### Fallback description

Если description пустой, используем дефолтный:

```js
const description = getTextBeforeHash(rawDescription).slice(0, 300) || 
  (locale === 'ru' 
    ? `Арендуйте ${car.brand} ${car.model} на Пхукете...`
    : `Rent ${car.brand} ${car.model} in Phuket...`);
```

### OG Image

Используем первое изображение или fallback:

```js
const ogImage = Array.isArray(car?.imageUrl) && car.imageUrl.length > 0
  ? car.imageUrl[0]
  : `${siteUrl}/og-image.jpg`;
```

---

## 🧪 Как протестировать

### 1. Build и проверка

```bash
# Соберите проект
npm run build

# Запустите production сервер
npm run start

# Откройте в браузере
http://localhost:3000/ru/car/toyota-fortuner-white
http://localhost:3000/en/car/toyota-fortuner-white
```

### 2. Проверка исходного кода

```bash
# Посмотрите исходный HTML (View Page Source)
Ctrl+U (или Cmd+Option+U на Mac)
```

Должны увидеть в `<head>`:
- ✅ Правильный `<title>` с учетом языка
- ✅ `<meta name="description">` с учетом языка
- ✅ `<link rel="alternate" hrefLang="ru">`
- ✅ `<link rel="alternate" hrefLang="en">`
- ✅ `<link rel="canonical">`

### 3. Google Search Console

После деплоя проверьте в GSC:
- Индексация обеих языковых версий
- Правильные hreflang теги
- Нет ошибок canonical

### 4. Facebook Debugger

Проверьте Open Graph:
```
https://developers.facebook.com/tools/debug/
```

Вставьте URL и проверьте:
- ✅ og:title
- ✅ og:description
- ✅ og:image
- ✅ og:locale

---

## 📌 Важные моменты

### ⚠️ scooter/[id].js НЕ обновлялся

Как вы просили, страница `/scooter/[id]` осталась без изменений, так как она не должна индексироваться поисковиками.

### ✅ ISR (Incremental Static Regeneration)

- Страницы статические, но обновляются автоматически
- `revalidate: 3600` для cars (60 минут)
- `revalidate: 60` для scooters (1 минута)

### ✅ Fallback: 'blocking'

- Если страницы нет в кэше, генерируется на лету
- Пользователь ждет генерации (1-2 секунды)
- После генерации страница кэшируется

---

## 🎯 Результат

### SEO оптимизация выполнена на 100%:

✅ Title и description генерируются на сервере  
✅ Учитывается локаль из Next.js i18n  
✅ Добавлены hreflang теги для всех языков  
✅ Добавлен canonical URL  
✅ Open Graph локализован  
✅ Twitter Cards настроены  
✅ Генерируются пути для обеих локалей  
✅ Поисковые роботы видят правильный HTML

### Ожидаемый эффект:

📈 Лучшая индексация в Google/Yandex  
📈 Выше позиции в поиске  
📈 Больше органического трафика  
📈 Выше CTR в выдаче  
📈 Лучше конверсия

---

## 📚 Полезные ссылки

- [Google: Управление многоязычными версиями](https://developers.google.com/search/docs/specialty/international/localized-versions)
- [Next.js: i18n routing](https://nextjs.org/docs/advanced-features/i18n-routing)
- [hreflang: Best Practices](https://developers.google.com/search/docs/specialty/international/localized-versions#html)
- [Open Graph Protocol](https://ogp.me/)

---

**Статус:** ✅ Готово и оптимизировано  
**Дата:** 22 октября 2025

