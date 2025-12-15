import { useEffect } from 'react';
import { useRouter } from 'next/router';
import LoadingSpinner from '../components/LoadingSpinner';
import { useLanguage } from '../contexts/LanguageContext';
import { api } from '../utils/api';

const CatchAllRedirectPage = () => {
  const router = useRouter();
  const { language } = useLanguage();
  useEffect(() => {
    if (!router.isReady) {
      return;
    }

    const rawSlug = router.query.slug;
    const slugParts = Array.isArray(rawSlug)
      ? rawSlug.filter(Boolean)
      : rawSlug
        ? [rawSlug]
        : [];

    if (!slugParts.length) {
      router.replace('/404');
      return;
    }

    if (slugParts.length === 1 && slugParts[0] === '404') {
      return;
    }

    const shortUrlId = slugParts.join('/');
    let isCancelled = false;

    const resolveShortUrl = async () => {
      try {
        const response = await api.getShortUrl(shortUrlId);

        if (isCancelled) {
          return;
        }

        const destination = response?.data?.originalUrl;

        if (response?.success && destination) {
          window.location.replace(destination);
          return;
        }

        router.replace('/404');
      } catch (error) {
        console.error('Ошибка при получении короткой ссылки:', error);

        if (!isCancelled) {
          router.replace('/404');
        }
      }
    };

    resolveShortUrl();

    return () => {
      isCancelled = true;
    };
  }, [router]);

  return (
    <LoadingSpinner
      isOpen
      message={language === 'ru' ? 'Перенаправляем вас...' : 'Redirecting you...'}
    />
  );
};

export default CatchAllRedirectPage;

