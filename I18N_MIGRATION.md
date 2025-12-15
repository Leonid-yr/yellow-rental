# Миграция на URL-based локализацию

## Что было сделано

### 1. Настройка Next.js i18n
- ✅ Добавлена конфигурация i18n в `next.config.mjs`
- ✅ Установлены локали: `en`, `ru`
- ✅ Дефолтная локаль: `ru`
- ✅ Включено автоопределение языка браузера

### 2. Обновление LanguageContext
- ✅ Переработан для использования `locale` из Next.js router
- ✅ Удалена зависимость от localStorage
- ✅ Функция `changeLanguage` теперь использует `router.push` с опцией locale

### 3. Обновление навигации
- ✅ Обновлен `Header.jsx` - `handleSearch` теперь использует `router.push`
- ✅ Обновлен `agent.js` - заменены `window.location.replace` на `router.replace`
- ✅ Все компоненты с Link уже работают автоматически с локалями

### 4. Обновление API и SEO
- ✅ Обновлен `sitemap.xml.js` для генерации локализованных URL
- ✅ Добавлены hreflang теги в sitemap
- ✅ Обновлен `_document.js` для динамического `lang` атрибута
- ✅ Создан middleware для обработки запросов

### 5. Утилиты
- ✅ Создан `src/utils/i18n.js` с helper функциями для работы с локалями

## Как теперь работает приложение

### Структура URL

**Раньше:**
- `/` - главная (язык в localStorage)
- `/scooters/honda-click` - скутер
- `/cars` - автомобили

**Теперь:**
- `/ru` или `/en` - главная (редирект с `/` на дефолтную локаль)
- `/ru/scooters/honda-click` или `/en/scooters/honda-click` - скутер
- `/ru/cars` или `/en/cars` - автомобили

### Автоматические возможности Next.js

1. **Автоопределение языка**
   - При первом заходе Next.js определит язык браузера
   - Автоматически перенаправит на соответствующую локаль

2. **Сохранение локали при навигации**
   - Все компоненты Link автоматически сохраняют текущую локаль
   - При клике на ссылку пользователь останется на том же языке

3. **Переключение языка**
   - LanguageSwitcher переключает язык через `router.push` с опцией locale
   - URL изменяется с сохранением текущей страницы

## Как протестировать

### 1. Запуск dev сервера
```bash
npm run dev
```

### 2. Проверка локалей
- Откройте `http://localhost:3000` - должен редиректнуть на `/ru` или `/en`
- Попробуйте напрямую:
  - `http://localhost:3000/ru` - русская версия
  - `http://localhost:3000/en` - английская версия

### 3. Проверка навигации
- Переключите язык через LanguageSwitcher
- Убедитесь, что URL изменился
- Перейдите на другую страницу - язык должен сохраниться

### 4. Проверка поиска скутеров
- Заполните форму поиска на главной
- Нажмите "Найти скутеры"
- URL должен остаться в той же локали

### 5. Проверка sitemap
- Откройте `http://localhost:3000/sitemap.xml`
- Убедитесь, что все URL имеют префиксы `/en` и `/ru`
- Проверьте наличие hreflang тегов

## Что делать дальше

### SEO оптимизация
1. Добавить hreflang теги в `<Head>` каждой страницы:
```jsx
import Head from 'next/head';
import { useRouter } from 'next/router';
import { generateHreflangLinks } from '../utils/i18n';

function MyPage() {
  const router = useRouter();
  const hreflangLinks = generateHreflangLinks(router.asPath);
  
  return (
    <>
      <Head>
        {hreflangLinks.map(link => (
          <link key={link.hreflang} {...link} />
        ))}
      </Head>
      {/* ... */}
    </>
  );
}
```

### Redirects для старых URL
Если у вас были внешние ссылки на старые URL без локали, добавьте редиректы в `next.config.mjs`:
```js
async redirects() {
  return [
    {
      source: '/scooters/:slug',
      destination: '/ru/scooters/:slug',
      permanent: false,
    },
    // ... другие редиректы
  ];
}
```

### Перевод мета-тегов
Обновите страницы для использования локализованных мета-тегов:
```jsx
<Head>
  <title>{language === 'ru' ? 'Аренда скутеров' : 'Scooter Rental'}</title>
  <meta name="description" content={getTranslation(language, 'metaDescription')} />
</Head>
```

## Возможные проблемы

### 1. Кэширование браузера
- Очистите кэш браузера
- Используйте режим инкогнито для тестирования

### 2. API routes
- API routes остаются без префикса локали (`/api/*`)
- Это правильное поведение

### 3. Статические файлы
- Файлы в `/public` доступны без префикса локали
- Это нормально

## Производство (Production)

Перед деплоем:
1. Проверьте все редиректы в `next.config.mjs`
2. Убедитесь, что `baseUrl` в sitemap.xml.js корректный
3. Протестируйте переключение языков
4. Проверьте все внешние ссылки

```bash
npm run build
npm run start
```

## Полезные ссылки

- [Next.js Internationalization](https://nextjs.org/docs/advanced-features/i18n-routing)
- [Localization Best Practices](https://developers.google.com/search/docs/specialty/international/localized-versions)

