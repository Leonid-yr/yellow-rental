import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import '../styles/globals.css';
import { LanguageProvider } from '../contexts/LanguageContext';
import Header from '../components/Header';
import Footer from '@/components/Footer';
import LoadingSpinner from '../components/LoadingSpinner';
import Script from 'next/script';

export default function App({ Component, pageProps }) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const handleStart = (url) => {
      console.log('🔄 Route change start:', url, 'Current path:', router.pathname);
      setIsLoading(true);
    };

    const handleComplete = (url) => {
      console.log('✅ Route change complete:', url, 'New path:', router.pathname);
      setIsLoading(false);
    };

    const handleError = (err, url) => {
      console.log('❌ Route change error:', err, url);
      setIsLoading(false);
    };

    router.events.on('routeChangeStart', handleStart);
    router.events.on('routeChangeComplete', handleComplete);
    router.events.on('routeChangeError', handleError);

    return () => {
      router.events.off('routeChangeStart', handleStart);
      router.events.off('routeChangeComplete', handleComplete);
      router.events.off('routeChangeError', handleError);
    };
  }, [router]); // Возвращаем router в зависимости

  // Отслеживаем переходы между страницами
  useEffect(() => {
    const handleRouteChange = (url) => {
      window.gtag('config', 'G-Q58PBRP68Y', {
        page_path: url,
      });
    };
    router.events.on('routeChangeComplete', handleRouteChange);
    return () => {
      router.events.off('routeChangeComplete', handleRouteChange);
    };
  }, [router.events]);
  return (
    <>
      {/* Яндекс.Метрика */}
      <Script
        id="yandex-metrika"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            (function(m,e,t,r,i,k,a){
              m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
              m[i].l=1*new Date();
              k=e.createElement(t),a=e.getElementsByTagName(t)[0],
              k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
            })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");

            ym(92140163, "init", {
              clickmap:true,
              trackLinks:true,
              accurateTrackBounce:true,
              webvisor:true
            });
          `,
        }}
      />
           {/* Google Analytics */}
           <Script
              strategy="afterInteractive"
              src="https://www.googletagmanager.com/gtag/js?id=G-Q58PBRP68Y"
            />
            <Script
              id="google-analytics"
              strategy="afterInteractive"
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', 'G-Q58PBRP68Y', { page_path: window.location.pathname });
                `,
              }}
          />
      {/* /Google Analytics */}
      <noscript>
        <div>
          <img
            src="https://mc.yandex.ru/watch/92140163"
            style={{ position: 'absolute', left: '-9999px' }}
            alt=""
          />
        </div>
      </noscript>

      <LanguageProvider>
        <div>
          <Header />
          <Component {...pageProps} />
          <Footer/>
          {isLoading && <LoadingSpinner isOpen={isLoading} />}
        </div>
      </LanguageProvider>
    </>
  );
}