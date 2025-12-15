import Head from 'next/head';
import { useRouter } from 'next/router';
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../utils/api';
import styles from './index.module.css';
import { BookOpen, ArrowRight } from 'lucide-react';

// Серверная генерация мета-данных и данных статей
export async function getStaticProps({ locale }) {
  // Формируем SEO мета-данные на сервере с учетом локали
  const pageTitle = locale === 'ru' 
    ? 'Статьи и полезная информация | Yellow Rental'
    : 'Articles and Useful Information | Yellow Rental';
  
  const description = locale === 'ru' 
    ? 'Полезные статьи об аренде транспорта на Пхукете, советы путешественникам, информация о достопримечательностях и многое другое.'
    : 'Useful articles about transport rental in Phuket, travel tips, information about attractions and more.';

  const keywords = locale === 'ru'
    ? 'статьи пхукет, аренда транспорта пхукет, советы путешественникам пхукет, достопримечательности пхукет'
    : 'phuket articles, transport rental phuket, travel tips phuket, phuket attractions';

  // Получаем статьи на сервере через API
  let articles = [];
  try {
    const articlesResponse = await api.getArticles();
    articles = articlesResponse?.data || [];
  } catch (error) {
    console.error('Error fetching articles in getStaticProps:', error);
  }

  return {
    props: {
      // SEO props
      seoTitle: pageTitle,
      seoDescription: description,
      seoKeywords: keywords,
      locale: locale || 'ru',
      // Articles data
      articles: articles,
    },
    revalidate: 3600, // ISR - обновление каждые 60 минут
  };
}

export default function ArticlesPage({ seoTitle, seoDescription, seoKeywords, locale: pageLocale, articles: initialArticles }) {
  const { language } = useLanguage();
  const router = useRouter();

  // SEO данные из props (серверные)
  const siteUrl = 'https://yellow-rental.com';
  const currentPath = '/article';
  const locale = pageLocale === 'ru' ? 'ru_RU' : 'en_US';
  const ogImage = `${siteUrl}/og-image.jpg`;

  // Функция для получения превью текста с очисткой от Markdown
  const getPreviewText = (content, maxLength = 150) => {
    if (!content) return '';
    
    let text = content;
    
    // Удаляем HTML теги
    text = text.replace(/<[^>]*>/g, '');
    
    // Удаляем блоки кода (```code```) - сначала, чтобы не мешали
    text = text.replace(/```[\s\S]*?```/g, '');
    
    // Удаляем блоки кода с отступами
    text = text.replace(/^ {4,}.*$/gm, '');
    
    // Удаляем изображения ![alt](url)
    text = text.replace(/!\[([^\]]*)\]\([^)]+\)/g, '');
    
    // Удаляем ссылки [text](url) - оставляем только текст
    text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
    
    // Удаляем ссылки с референсами [text][ref]
    text = text.replace(/\[([^\]]+)\]\[[^\]]+\]/g, '$1');
    
    // Удаляем горизонтальные линии (--- или ***)
    text = text.replace(/^[-*_]{3,}$/gm, '');
    
    // Удаляем заголовки Markdown (# ## ### и т.д.)
    text = text.replace(/^#{1,6}\s+/gm, '');
    
    // Удаляем цитаты (> text)
    text = text.replace(/^>\s+/gm, '');
    
    // Удаляем списки (- item, * item, + item)
    text = text.replace(/^[\s]*[-*+]\s+/gm, '');
    
    // Удаляем нумерованные списки (1. item)
    text = text.replace(/^\d+\.\s+/gm, '');
    
    // Удаляем таблицы (| cell |) - убираем разделители
    text = text.replace(/\|/g, ' ');
    
    // Удаляем жирный текст (**text** или __text__) - перед курсивом
    text = text.replace(/\*\*([^*]+)\*\*/g, '$1');
    text = text.replace(/__([^_]+)__/g, '$1');
    
    // Удаляем зачеркнутый текст (~~text~~)
    text = text.replace(/~~([^~]+)~~/g, '$1');
    
    // Удаляем инлайн код (`code`)
    text = text.replace(/`([^`]+)`/g, '$1');
    
    // Удаляем курсив (*text* или _text_) - в последнюю очередь
    text = text.replace(/\*([^*\n]+)\*/g, '$1');
    text = text.replace(/_([^_\n]+)_/g, '$1');
    
    // Убираем лишние пробелы и переносы строк
    text = text.replace(/\n+/g, ' ');
    text = text.replace(/\s+/g, ' ');
    text = text.trim();
    
    // Обрезаем до нужной длины по словам
    if (text.length <= maxLength) return text;
    
    // Обрезаем по последнему пробелу, чтобы не резать слова
    const trimmed = text.substring(0, maxLength);
    const lastSpace = trimmed.lastIndexOf(' ');
    return (lastSpace > 0 ? trimmed.substring(0, lastSpace) : trimmed) + '...';
  };

  // Обработчик клика на карточку статьи
  const handleArticleClick = (articleUrl) => {
    if (articleUrl) {
      router.push(`/article/${articleUrl}`);
    }
  };

  return (
    <div className={styles.container}>
      <Head>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDescription} />
        <meta name="keywords" content={seoKeywords} />
        <meta name="robots" content="index, follow" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta httpEquiv="Content-Language" content={pageLocale} />

        {/* hreflang теги для альтернативных языков */}
        <link rel="alternate" hrefLang="ru" href={`${siteUrl}${currentPath}`} />
        <link rel="alternate" hrefLang="en" href={`${siteUrl}/en${currentPath}`} />
        <link rel="alternate" hrefLang="x-default" href={`${siteUrl}${currentPath}`} />

        {/* Canonical URL */}
        <link rel="canonical" href={pageLocale === 'ru' ? `${siteUrl}${currentPath}` : `${siteUrl}/en${currentPath}`} />

        <meta property="og:type" content="website" />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDescription} />
        <meta property="og:url" content={pageLocale === 'ru' ? `${siteUrl}${currentPath}` : `${siteUrl}/en${currentPath}`} />
        <meta property="og:site_name" content="Yellow Ride Rental co.,ltd" />
        <meta property="og:locale" content={locale} />
        <meta property="og:locale:alternate" content={pageLocale === 'ru' ? 'en_US' : 'ru_RU'} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:alt" content={pageLocale === 'ru' ? 'Статьи Yellow Rental' : 'Yellow Rental Articles'} />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seoTitle} />
        <meta name="twitter:description" content={seoDescription} />
        <meta name="twitter:image" content={ogImage} />
        <meta name="author" content="Yellow Rental" />
      </Head>

      {/* Hero Section */}
      <div className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>
            {language === 'ru' ? 'Статьи и полезная информация' : 'Articles and Useful Information'}
          </h1>
          <p className={styles.heroDescription}>
            {language === 'ru' 
              ? 'Полезные статьи об аренде транспорта на Пхукете, советы путешественникам и многое другое'
              : 'Useful articles about transport rental in Phuket, travel tips and more'}
          </p>
        </div>
      </div>

      {/* Articles Grid */}
      <div className={styles.content}>
        {initialArticles.length === 0 ? (
          <div className={styles.emptyContainer}>
            <BookOpen size={64} className={styles.emptyIcon} />
            <p className={styles.emptyText}>
              {language === 'ru' ? 'Статьи пока не добавлены' : 'No articles yet'}
            </p>
          </div>
        ) : (
          <div className={styles.articlesGrid}>
            {initialArticles.map((article) => {
              const title = language === 'ru' ? article.titleRu : article.titleEn;
              const content = language === 'ru' ? article.content : article.contentEn;
              const previewText = getPreviewText(content);

              return (
                <article 
                  key={article.id} 
                  className={styles.articleCard}
                  onClick={() => handleArticleClick(article.url)}
                >
                  {/* Image Container */}
                  <div className={styles.imageContainer}>
                    {article.imageUrl ? (
                      <img 
                        src={article.imageUrl} 
                        alt={title} 
                        className={styles.image}
                      />
                    ) : (
                      <div className={styles.imagePlaceholder}>
                        <BookOpen size={48} className={styles.placeholderIcon} />
                      </div>
                    )}
                    <div className={styles.imageOverlay}>
                      <div className={styles.readMoreButton}>
                        <span>{language === 'ru' ? 'Читать' : 'Read'}</span>
                        <ArrowRight size={16} />
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className={styles.cardContent}>
                    <h2 className={styles.articleTitle}>{title}</h2>
                    {previewText && (
                      <p className={styles.articlePreview}>{previewText}</p>
                    )}
                    <div className={styles.cardFooter}>
                      <div className={styles.readMoreLink}>
                        <span>{language === 'ru' ? 'Читать далее' : 'Read more'}</span>
                        <ArrowRight size={16} />
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

