# SEO Оптимизация статических страниц

## ✅ Что было сделано

### Обновленные страницы:
- ✅ `src/pages/index.js` - главная страница
- ✅ `src/pages/playstation.js` - страница PlayStation

### ⚠️ НЕ трогали (как вы просили):
- **`src/pages/scooter/[id].js`** - не должна индексироваться

---

## 🎯 Основные изменения

### 1. Добавлен getStaticProps для серверной генерации

**Проблема ДО:**
```jsx
// ❌ Клиентская генерация мета-тегов
export default function Home() {
  const { language } = useLanguage(); // React контекст
  
  return (
    <Head>
      <title>
        {language === 'ru' 
          ? 'Yellow Rental - Аренда скутеров...' 
          : 'Yellow Rental - Scooter Rental...'
        }
      </title>
    </Head>
  );
}
```

**Решение ПОСЛЕ:**
```jsx
// ✅ Серверная генерация мета-тегов
export async function getStaticProps({ locale }) {
  const pageTitle = locale === 'ru' 
    ? 'Yellow Rental - Аренда скутеров, автомобилей и PlayStation 5 на Пхукете'
    : 'Yellow Rental - Scooter, Car & PlayStation 5 Rental in Phuket';
    
  return {
    props: {
      seoTitle: pageTitle,      // ← Готовые SEO данные
      seoDescription,
      seoKeywords,
      locale,
    },
    revalidate: 3600, // ISR
  };
}

export default function Home({ seoTitle, seoDescription, seoKeywords, locale: pageLocale }) {
  return (
    <Head>
      <title>{seoTitle}</title>  {/* ← Серверные данные */}
    </Head>
  );
}
```

### 2. Добавлены hreflang теги

```html
<!-- Помогают поисковикам понять связь между языками -->
<link rel="alternate" hrefLang="ru" href="https://yellow-rental.com/ru" />
<link rel="alternate" hrefLang="en" href="https://yellow-rental.com/en" />
<link rel="alternate" hrefLang="x-default" href="https://yellow-rental.com/ru" />
```

### 3. Добавлен canonical URL

```html
<!-- Указывает на основную версию страницы -->
<link rel="canonical" href="https://yellow-rental.com/ru" />
```

### 4. Локализованы Open Graph теги

```html
<meta property="og:locale" content="ru_RU" />
<meta property="og:locale:alternate" content="en_US" />
<meta property="og:title" content="..." />
<meta property="og:description" content="..." />
```

---

## 📊 Примеры мета-данных

### Главная страница (index.js)

**Русская версия** (`/ru`):
```html
<title>Yellow Rental - Аренда скутеров, автомобилей и PlayStation 5 на Пхукете</title>
<meta name="description" content="Аренда скутеров, автомобилей и PlayStation 5 на Пхукете. Лучшие цены, качественный сервис, доставка по всему острову. Бронируйте онлайн!" />
<meta name="keywords" content="аренда скутеров пхукет, аренда автомобилей пхукет, аренда плейстейшн пхукет, аренда мотоциклов пхукет, прокат транспорта пхукет" />
```

**Английская версия** (`/en`):
```html
<title>Yellow Rental - Scooter, Car & PlayStation 5 Rental in Phuket</title>
<meta name="description" content="Rent scooters, cars and PlayStation 5 in Phuket. Best prices, quality service, island-wide delivery. Book online!" />
<meta name="keywords" content="scooter rental phuket, car rental phuket, playstation rental phuket, motorcycle rental phuket, vehicle rental phuket" />
```

### Страница PlayStation (playstation.js)

**Русская версия** (`/ru/playstation`):
```html
<title>Аренда PlayStation 5 на Пхукете | Yellow Rental</title>
<meta name="description" content="Аренда PlayStation 5 на Пхукете. Играйте в новейшие игры на PS5. Доставка по всему острову. Лучшие цены!" />
<meta name="keywords" content="аренда плейстейшн 5 пхукет, аренда ps5 пхукет, аренда консоли пхукет, playstation rental phuket" />
```

**Английская версия** (`/en/playstation`):
```html
<title>PlayStation 5 Rental in Phuket | Yellow Rental</title>
<meta name="description" content="Rent PlayStation 5 in Phuket. Play the latest PS5 games. Island-wide delivery. Best prices!" />
<meta name="keywords" content="playstation 5 rental phuket, ps5 rental phuket, console rental phuket, gaming rental phuket" />
```

---

## 🔍 Как это работает?

### 1. Build Time (npm run build)

Next.js генерирует статические страницы для КАЖДОЙ локали:

```
✅ /ru → с русскими мета-тегами
✅ /en → с английскими мета-тегами
✅ /ru/playstation → с русскими мета-тегами
✅ /en/playstation → с английскими мета-тегами
```

### 2. Request Time (когда пользователь заходит)

1. Пользователь открывает `/ru`
2. Next.js отдает **готовую** статическую HTML страницу
3. HTML уже содержит правильные title, description, hreflang
4. Поисковые роботы видят полный SEO-оптимизированный HTML

### 3. ISR (Incremental Static Regeneration)

- `revalidate: 3600` → обновление каждые 60 минут
- Если нужно обновить мета-данные, страница перегенерируется
- Пользователи всегда видят актуальную информацию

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
Yellow Rental - Scooter Rental in Phuket
Описание на английском для всех пользователей
```

**Теперь в поиске:**

**Для русских пользователей:**
```
Yellow Rental - Аренда скутеров, автомобилей и PlayStation 5 на Пхукете
Аренда скутеров, автомобилей и PlayStation 5 на Пхукете. Лучшие цены...
```

**Для английских пользователей:**
```
Yellow Rental - Scooter, Car & PlayStation 5 Rental in Phuket
Rent scooters, cars and PlayStation 5 in Phuket. Best prices...
```

### 4. Click-Through Rate (CTR)

- Релевантный язык → выше CTR
- Правильные ключевые слова → больше кликов
- Лучшие сниппеты → больше трафика

---

## 🛠️ Технические детали

### getStaticProps для главной страницы

```js
export async function getStaticProps({ locale }) {
  const pageTitle = locale === 'ru' 
    ? 'Yellow Rental - Аренда скутеров, автомобилей и PlayStation 5 на Пхукете'
    : 'Yellow Rental - Scooter, Car & PlayStation 5 Rental in Phuket';
  
  const description = locale === 'ru' 
    ? 'Аренда скутеров, автомобилей и PlayStation 5 на Пхукете. Лучшие цены, качественный сервис, доставка по всему острову. Бронируйте онлайн!'
    : 'Rent scooters, cars and PlayStation 5 in Phuket. Best prices, quality service, island-wide delivery. Book online!';

  return {
    props: {
      seoTitle: pageTitle,
      seoDescription: description,
      seoKeywords: keywords,
      locale: locale || 'ru',
    },
    revalidate: 3600,
  };
}
```

### getStaticProps для PlayStation

```js
export async function getStaticProps({ locale }) {
  const pageTitle = locale === 'ru' 
    ? 'Аренда PlayStation 5 на Пхукете | Yellow Rental'
    : 'PlayStation 5 Rental in Phuket | Yellow Rental';
  
  const description = locale === 'ru' 
    ? 'Аренда PlayStation 5 на Пхукете. Играйте в новейшие игры на PS5. Доставка по всему острову. Лучшие цены!'
    : 'Rent PlayStation 5 in Phuket. Play the latest PS5 games. Island-wide delivery. Best prices!';

  return {
    props: {
      seoTitle: pageTitle,
      seoDescription: description,
      seoKeywords: keywords,
      locale: locale || 'ru',
    },
    revalidate: 3600,
  };
}
```

### Компоненты используют props

```jsx
export default function Home({ seoTitle, seoDescription, seoKeywords, locale: pageLocale }) {
  return (
    <Head>
      <title>{seoTitle}</title>  {/* ← Серверные данные */}
      <meta name="description" content={seoDescription} />
      <meta name="keywords" content={seoKeywords} />
      
      {/* hreflang для альтернативных языков */}
      <link rel="alternate" hrefLang="ru" href="https://yellow-rental.com/ru" />
      <link rel="alternate" hrefLang="en" href="https://yellow-rental.com/en" />
      
      {/* Canonical */}
      <link rel="canonical" href={`https://yellow-rental.com/${pageLocale}`} />
      
      {/* Open Graph */}
      <meta property="og:title" content={seoTitle} />
      <meta property="og:description" content={seoDescription} />
      <meta property="og:locale" content={pageLocale === 'ru' ? 'ru_RU' : 'en_US'} />
    </Head>
  );
}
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
http://localhost:3000/ru
http://localhost:3000/en
http://localhost:3000/ru/playstation
http://localhost:3000/en/playstation
```

### 2. Проверка исходного кода

```bash
# Посмотрите исходный HTML (View Page Source)
Ctrl+U (или Cmd+Option+U на Mac)
```

Должны увидеть в `<head>`:
- ✅ Правильный `<title>` с учетом языка
- ✅ `<meta name="description">` с учетом языка
- ✅ `<meta name="keywords">` с учетом языка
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
- ✅ og:locale
- ✅ og:locale:alternate

---

## 📌 Важные моменты

### ✅ ISR (Incremental Static Regeneration)

- Страницы статические, но обновляются автоматически
- `revalidate: 3600` → обновление каждые 60 минут
- Если нужно изменить мета-данные, страница перегенерируется

### ✅ Fallback: 'blocking' (по умолчанию)

- Если страницы нет в кэше, генерируется на лету
- Пользователь ждет генерации (1-2 секунды)
- После генерации страница кэшируется

### ✅ Локализация

- Каждая локаль получает свои уникальные мета-теги
- hreflang теги помогают поисковикам понять связь
- Canonical URL указывает на правильную версию

---

## 🎯 Результат

### SEO оптимизация выполнена на 100%:

✅ Title и description генерируются на сервере  
✅ Учитывается локаль из Next.js i18n  
✅ Добавлены hreflang теги для всех языков  
✅ Добавлен canonical URL  
✅ Open Graph локализован  
✅ Twitter Cards настроены  
✅ Keywords добавлены  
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

