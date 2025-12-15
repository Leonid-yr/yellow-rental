import Head from 'next/head';
import { useRouter } from 'next/router';
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../utils/api';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import styles from './[url].module.css';
import { ArrowLeft, Calendar, Clock } from 'lucide-react';
import Link from 'next/link';

// Генерация статических путей для всех статей
export async function getStaticPaths() {
  try {
    const articlesResponse = await api.getArticles();
    
    // Проверяем структуру ответа
    if (!articlesResponse || !articlesResponse.success) {
      console.warn('Articles API response is not successful:', articlesResponse);
      return {
        paths: [],
        fallback: 'blocking',
      };
    }

    const articles = articlesResponse?.data || [];
    
    if (!Array.isArray(articles) || articles.length === 0) {
      console.warn('No articles found or articles is not an array');
      return {
        paths: [],
        fallback: 'blocking',
      };
    }
    
    // Фильтруем статьи, у которых есть URL
    const articlesWithUrl = articles
      .filter(article => article && article.url)
      .map(article => ({ url: article.url }));

    // Локали для генерации путей
    const locales = ['en', 'ru'];
    
    // Создаем пути для каждой статьи на КАЖДОМ языке
    const paths = articlesWithUrl.flatMap((article) => 
      locales.map((locale) => ({
        params: { url: article.url },
        locale,
      }))
    );

    return {
      paths,
      fallback: 'blocking',
    };
  } catch (error) {
    console.error('Error generating static paths for articles:', error);
    // При ошибке возвращаем пустой массив, но оставляем fallback: 'blocking'
    // чтобы страницы могли генерироваться по запросу
    return {
      paths: [],
      fallback: 'blocking',
    };
  }
}

// Получение данных статьи
export async function getStaticProps({ params, locale }) {
  try {
    if (!params?.url) {
      return {
        notFound: true,
      };
    }

    let articleResponse;
    try {
      articleResponse = await api.getArticleByUrl(params.url);
    } catch (apiError) {
      console.error('Error calling api.getArticleByUrl:', apiError);
      return {
        notFound: true,
      };
    }
    
    // Проверяем успешность ответа и наличие данных
    if (!articleResponse) {
      console.warn('Article response is null or undefined for URL:', params.url);
      return {
        notFound: true,
      };
    }

    if (!articleResponse.success || !articleResponse.data) {
      console.warn('Article not found or response unsuccessful:', {
        url: params.url,
        success: articleResponse?.success,
        hasData: !!articleResponse?.data,
        response: articleResponse
      });
      return {
        notFound: true,
      };
    }

    const article = articleResponse.data;

    // Дополнительная проверка наличия обязательных полей
    if (!article || (!article.titleRu && !article.titleEn)) {
      return {
        notFound: true,
      };
    }

    // Формируем SEO мета-данные на сервере с учетом локали
    const title = (locale === 'ru' ? article.titleRu : article.titleEn) || article.titleRu || article.titleEn || 'Article';
    const content = (locale === 'ru' ? article.content : article.contentEn) || article.content || article.contentEn || '';
    
    // Получаем превью текста для description
    const getPreviewText = (text, maxLength = 160) => {
      if (!text) return '';
      const plainText = text.replace(/<[^>]*>/g, '').replace(/[#*`\[\]]/g, '').trim();
      if (plainText.length <= maxLength) return plainText;
      return plainText.substring(0, maxLength) + '...';
    };

    const pageTitle = `${title} | Yellow Rental`;
    const description = getPreviewText(content) || 'Article from Yellow Rental';

    return {
      props: {
        article,
        seoTitle: pageTitle,
        seoDescription: description,
        locale: locale || 'ru',
      },
      revalidate: 3600, // ISR - обновление каждые 60 минут
    };
  } catch (error) {
    console.error('Error fetching article:', error);
    return {
      notFound: true,
    };
  }
}

export default function ArticlePage({ article, seoTitle, seoDescription, locale: pageLocale }) {
  const { language } = useLanguage();
  const router = useRouter();

  if (!article) {
    return null;
  }

  const title = language === 'ru' ? article.titleRu : article.titleEn;
  const content = language === 'ru' ? article.content : article.contentEn;

  // Форматирование даты
  const formatDate = (timestamp, lang) => {
    if (!timestamp) return '';
    
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    
    if (lang === 'ru') {
      return date.toLocaleDateString('ru-RU', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } else {
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }
  };

  const formattedDate = article.updatedAt ? formatDate(article.updatedAt, language) : '';
  const readingTime = language === 'ru' ? '5 минут чтения' : '5 min read';

  // SEO данные
  const siteUrl = 'https://yellow-rental.com';
  const currentPath = `/article/${article.url}`;
  const locale = pageLocale === 'ru' ? 'ru_RU' : 'en_US';
  const ogImage = article.imageUrl || `${siteUrl}/og-image.jpg`;

  return (
    <div className={styles.container}>
      <Head>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDescription} />
        <meta name="robots" content="index, follow" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta httpEquiv="Content-Language" content={pageLocale} />

        {/* hreflang теги */}
        <link rel="alternate" hrefLang="ru" href={`${siteUrl}${currentPath}`} />
        <link rel="alternate" hrefLang="en" href={`${siteUrl}/en${currentPath}`} />
        <link rel="alternate" hrefLang="x-default" href={`${siteUrl}${currentPath}`} />

        {/* Canonical URL */}
        <link rel="canonical" href={pageLocale === 'ru' ? `${siteUrl}${currentPath}` : `${siteUrl}/en${currentPath}`} />

        <meta property="og:type" content="article" />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDescription} />
        <meta property="og:url" content={pageLocale === 'ru' ? `${siteUrl}${currentPath}` : `${siteUrl}/en${currentPath}`} />
        <meta property="og:site_name" content="Yellow Ride Rental co.,ltd" />
        <meta property="og:locale" content={locale} />
        <meta property="og:locale:alternate" content={pageLocale === 'ru' ? 'en_US' : 'ru_RU'} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:alt" content={title} />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seoTitle} />
        <meta name="twitter:description" content={seoDescription} />
        <meta name="twitter:image" content={ogImage} />
        <meta name="author" content="Yellow Rental" />
      </Head>

      {/* Back Button */}
      <div className={styles.backButtonContainer}>
        <Link href="/article" className={styles.backButton}>
          <ArrowLeft size={20} />
          <span>{language === 'ru' ? 'Назад к статьям' : 'Back to articles'}</span>
        </Link>
      </div>

      {/* Article Header */}
      <div className={styles.articleHeaderContainer}>
        <h1 className={styles.articleTitle}>{title}</h1>
        
        {/* Meta Information */}
        <div className={styles.articleMeta}>
          {formattedDate && (
            <div className={styles.metaItem}>
              <Calendar size={16} />
              <span>{formattedDate}</span>
            </div>
          )}
          <div className={styles.metaItem}>
            <Clock size={16} />
            <span>{readingTime}</span>
          </div>
        </div>
      </div>

      {/* Article */}
      <article className={styles.article}>
        {/* Hero Image */}
        {article.imageUrl && (
          <div className={styles.heroImage}>
            <img src={article.imageUrl} alt={title} />
          </div>
        )}

        {/* Article Content */}
        <div className={styles.articleContent}>
          {/* Markdown Content */}
          <div className={styles.markdownContent}>
            <ReactMarkdown 
              remarkPlugins={[remarkGfm]}
              components={{
                table: ({ children }) => (
                  <div className={styles.tableWrapper}>
                    <table>{children}</table>
                  </div>
                ),
              }}
            >
              {content || ''}
            </ReactMarkdown>
          </div>
        </div>
      </article>
    </div>
  );
}

