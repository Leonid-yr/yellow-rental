import { api } from '../../utils/api';

export default async function handler(req, res) {
  try {
    const baseUrl = 'https://yellow-rental.com';
    
    // Получаем все скутеры и автомобили
    const [scootersResponse, carsResponse] = await Promise.all([
      api.getBikes(),
      api.getCars()
    ]);

    // Функция для создания slug
    const createSlug = (brand, model, color, bikeNumber) => {
      const brandSlug = brand
        ?.toLowerCase()
        .replace(/[^a-z0-9а-яё]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '') || '';

      const modelSlug = model
        ?.toLowerCase()
        .replace(/[^a-z0-9а-яё]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '') || '';

      const colorSlug = color
        ?.toLowerCase()
        .replace(/[^a-z0-9а-яё]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '') || '';

      const bikeNumberSlug = bikeNumber !== undefined && bikeNumber !== null
        ? bikeNumber
            .toString()
            .toLowerCase()
            .replace(/[^a-z0-9а-яё]/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-|-$/g, '')
        : '';

      return [brandSlug, modelSlug, colorSlug, bikeNumberSlug].filter(Boolean).join('-');
    };

// Фильтруем скутеры (только те, у которых addGreat === true и не в списке исключений)
const scooters = scootersResponse.data
  .filter(scooter => {
    const addBike = scooter.addBike || {};
    const excludedModels = ['Almera', 'Mirage', 'Celerio', 'Fortuner'];
    
    return addBike.addGreat === true && !excludedModels.includes(addBike.model);
  })
  .map(scooter => ({
    slug: createSlug(
      scooter.addBike.brand,
      scooter.addBike.model,
      scooter.addBike.color,
      scooter.addBike.bikeNumber
    ),
    lastmod: new Date().toISOString().split('T')[0]
  }));

    // Создаем slug для автомобилей
    const cars = carsResponse.data.map(car => ({
      slug: createSlug(
        car.addBike.brand,
        car.addBike.model,
        car.addBike.color
      ),
      lastmod: new Date().toISOString().split('T')[0]
    }));

    // Статические страницы
    const staticPages = [
      { url: '', priority: '1.0', changefreq: 'daily' }, // Главная
      { url: '/cars', priority: '0.8', changefreq: 'daily' },
      { url: '/contacts', priority: '0.8', changefreq: 'monthly' },
      { url: '/playstation', priority: '0.8', changefreq: 'weekly' },
      { url: '/partners', priority: '0.6', changefreq: 'monthly' },
      { url: '/investments', priority: '0.6', changefreq: 'monthly' }
    ];

    const locales = ['ru', 'en'];
    const currentDate = new Date().toISOString().split('T')[0];

    // Генерируем XML
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
  
  ${staticPages
    .map(page => `
  <url>
    <loc>${baseUrl}${page.url}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
    <xhtml:link rel="alternate" hreflang="ru" href="${baseUrl}${page.url}" />
    <xhtml:link rel="alternate" hreflang="en" href="${baseUrl}/en${page.url}" />
  </url>
  <url>
    <loc>${baseUrl}/en${page.url}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
    <xhtml:link rel="alternate" hreflang="ru" href="${baseUrl}${page.url}" />
    <xhtml:link rel="alternate" hreflang="en" href="${baseUrl}/en${page.url}" />
  </url>`)
    .join('')}
  
  ${scooters
    .map(scooter => `
  <url>
    <loc>${baseUrl}/scooters/${scooter.slug}</loc>
    <lastmod>${scooter.lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
    <xhtml:link rel="alternate" hreflang="ru" href="${baseUrl}/scooters/${scooter.slug}" />
    <xhtml:link rel="alternate" hreflang="en" href="${baseUrl}/en/scooters/${scooter.slug}" />
  </url>
  <url>
    <loc>${baseUrl}/en/scooters/${scooter.slug}</loc>
    <lastmod>${scooter.lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
    <xhtml:link rel="alternate" hreflang="ru" href="${baseUrl}/scooters/${scooter.slug}" />
    <xhtml:link rel="alternate" hreflang="en" href="${baseUrl}/en/scooters/${scooter.slug}" />
  </url>`)
    .join('')}
  
  ${cars
    .map(car => `
  <url>
    <loc>${baseUrl}/car/${car.slug}</loc>
    <lastmod>${car.lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
    <xhtml:link rel="alternate" hreflang="ru" href="${baseUrl}/car/${car.slug}" />
    <xhtml:link rel="alternate" hreflang="en" href="${baseUrl}/en/car/${car.slug}" />
  </url>
  <url>
    <loc>${baseUrl}/en/car/${car.slug}</loc>
    <lastmod>${car.lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
    <xhtml:link rel="alternate" hreflang="ru" href="${baseUrl}/car/${car.slug}" />
    <xhtml:link rel="alternate" hreflang="en" href="${baseUrl}/en/car/${car.slug}" />
  </url>`)
    .join('')}

</urlset>`;

    res.setHeader('Content-Type', 'text/xml');
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    res.status(200).send(sitemap);
  } catch (error) {
    console.error('Error generating sitemap:', error);
    res.status(500).json({ error: 'Failed to generate sitemap' });
  }
}

