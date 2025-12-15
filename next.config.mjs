/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: {
    // Отключаем ESLint во время сборки для избежания ошибок с TypeScript parser
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Отключаем проверку типов TypeScript во время сборки
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com',
        pathname: '/**',
      },
    ],
    qualities: [25, 50, 75, 85, 100], // Все возможные значения quality
    formats: ['image/webp', 'image/avif'], // Современные форматы для оптимизации
    minimumCacheTTL: 86400, // Кэширование на 1 день
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  // Конфигурация интернационализации
  i18n: {
    locales: ['en', 'ru'],
    defaultLocale: 'ru',
    localeDetection: true, // автоопределение языка браузера
  },

  async rewrites() {
    return [
      {
        source: '/bike/:agent',
        destination: '/scooters?utm_agent=:agent'
      },
      {
        source: '/ps/:agent',
        destination: '/playstation?utm_agent=:agent'
      },
      {
        source: '/sitemap.xml',
        destination: '/api/sitemap.xml',
      },
    ];
  },

  async redirects() {
    return [
      // Redirect RU-prefixed URLs to no-prefix (RU is default locale)
      {
        source: '/ru',
        destination: '/',
        permanent: true,
      },
      {
        source: '/ru/:path*',
        destination: '/:path*',
        permanent: true,
      },
      {
        source: '/bikes/ru',
        destination: '/',
        permanent: true, // 301
      },
      {
        source: '/forspecial',
        destination: '/',
        permanent: true, // 301
      },
      {
        source: '/delivery/ru',
        destination: '/',
        permanent: true, // 301
      },
      {
        source: '/cars/ru',
        destination: '/cars',
        permanent: true,
      },
      {
        source: '/rentps5/ru',
        destination: '/playstation',
        permanent: true,
      },
      {
        source: '/bikes/ru/tproduct/601029058-335376277641-honda-click-125i',
        destination: '/scooters/honda-click-125i-gray',
        permanent: true,
      },
      {
        source: '/bikes/ru/tproduct/601029058-351618649212-honda-lead-125',
        destination: '/scooters/honda-lead-red',
        permanent: true,
      },
      {
        source: '/bikes/ru/tproduct/601029058-725723173832-honda-scoopy-club-12',
        destination: '/scooters/honda-scoopy-white',
        permanent: true,
      },
      {
        source: '/bikes/ru/tproduct/601029058-692426622761-honda-click-160-abs',
        destination: '/scooters/honda-click-160-abs-white',
        permanent: true,
      },
      {
        source: '/bikes/ru/tproduct/601029058-852649894082-honda-click-160',
        destination: '/scooters/honda-click-160-black',
        permanent: true,
      },
      {
        source: '/bikes/ru/tproduct/601029058-704306737342-honda-pcx-160',
        destination: '/scooters/honda-pcx-160-purple',
        permanent: true,
      },
      {
        source: '/bikes/ru/tproduct/601029058-431267908961-honda-click-150i',
        destination: '/scooters/honda-click-150i-orange',
        permanent: true,
      },
      {
        source: '/bikes/ru/tproduct/601029058-702315410212-honda-pcx-160-abs',
        destination: 'scooters/honda-pcx-160-abs-grey',
        permanent: true,
      },
      {
        source: '/bikes/ru/tproduct/601029058-977734074942-honda-adv-160-abs',
        destination: '/scooters/honda-adv-160-black',
        permanent: true,
      },
      {
        source: '/bikes/ru/tproduct/601029058-107958321292-yamaha-n-max-155-abs',
        destination: '/scooters/yamaha-nmax-blue',
        permanent: true,
      },
      {
        source: '/bikes/ru/tproduct/601029058-297239822672-yamaha-aerox-155',
        destination: '/scooters/yamaha-aerox-red',
        permanent: true,
      },
      {
        source: '/bikes/ru/tproduct/601029058-278722690952-yamaha-aerox-155-abs',
        destination: '/scooters/yamaha-aerox-abs-violet',
        permanent: true,
      },
      {
        source: '/bikes/ru/tproduct/601029058-432954245462-yamaha-fazzio-125',
        destination: '/scooters/yamaha-fazzio-black',
        permanent: true,
      },
      {
        source: '/bikes/ru/tproduct/601029058-479216897552-yamaha-grand-filano-125',
        destination: '/scooters/yamaha-grand-filano-pink',
        permanent: true,
      },
      {
        source: '/bikes/ru/tproduct/601029058-986439808672-honda-cbr150r',
        destination: '/scooters/honda-cbr150r-red',
        permanent: true,
      },
      {
        source: '/cars/ru/tproduct/1059498741-873482400372-toyota-fortuner-24-7-mest',
        destination: '/car/toyota-fortuner-white',
        permanent: true,
      },
      {
        source: '/cars/ru/tproduct/1059498741-364527225202-suzuki-celerio-10',
        destination: '/car/suzuki-celerio-red',
        permanent: true,
      },
      {
        source: '/cars/ru/tproduct/1059498741-823569448491-nissan-almera-12',
        destination: '/car/nissan-almera-black',
        permanent: true,
      },
      {
        source: '/cars/ru/tproduct/1059498741-916925988422-mitsubishi-mirage-12',
        destination: '/car/mitsubishi-mirage-black',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;

