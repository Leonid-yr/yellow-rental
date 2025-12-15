import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useLanguage } from '../contexts/LanguageContext';
import { TrendingUp, Shield, DollarSign, Calculator, MessageCircle, Car, Wrench, Users, Percent, ArrowRightLeft } from 'lucide-react';
import styles from '../pages/index.module.css';
import investStyles from '../styles/Investments.module.css';

export async function getStaticProps({ locale }) {
  const pageTitle = locale === 'ru'
    ? 'Инвестиции | Yellow Rental'
    : 'Investments | Yellow Rental';

  const description = locale === 'ru'
    ? 'Инвестируйте в прокатный бизнес на Пхукете. От 50,000 THB под 20% годовых. Стабильный доход от аренды скутеров и PlayStation.'
    : 'Invest in rental business in Phuket. From 50,000 THB at 20% annual return. Stable income from scooter and PlayStation rentals.';

  return {
    props: {
      seoTitle: pageTitle,
      seoDescription: description,
      locale: locale || 'ru',
    },
    revalidate: 3600,
  };
}

export default function InvestmentsPage({ seoTitle, seoDescription, locale: pageLocale }) {
  const { language } = useLanguage();
  const [activeProgram, setActiveProgram] = useState('program1'); // 'program1' или 'program2'
  const [selectedExample, setSelectedExample] = useState('scooter'); // 'scooter' или 'car'
  const [investmentAmount, setInvestmentAmount] = useState(50000);
  const [inputValue, setInputValue] = useState('50000');

  const siteUrl = 'https://yellow-rental.com';
  const currentPath = '/investments';
  const currentUrl = `${siteUrl}${currentPath}`;
  const locale = pageLocale === 'ru' ? 'ru_RU' : 'en_US';
  const pageTitle = seoTitle;
  const description = seoDescription;
  const ogImage = `${siteUrl}/og-image.jpg`;

  const minInvestment = 50000;
  const isValidAmount = investmentAmount >= minInvestment;

  // Расчет доходности (только для валидных сумм)
  const annualReturn = isValidAmount ? investmentAmount * 0.20 : 0;
  const monthlyReturn = annualReturn / 12;
  const dailyReturn = annualReturn / 365;

  const handleAmountChange = (e) => {
    const rawValue = e.target.value;
    setInputValue(rawValue);
    
    if (rawValue === '' || rawValue === '0') {
      setInvestmentAmount(0);
    } else {
      const numValue = parseInt(rawValue) || 0;
      setInvestmentAmount(numValue);
    }
  };

  // Функция для правильного склонения слова "год" в русском языке
  const getYearWord = (years) => {
    if (language !== 'ru') return 'years';
    const mod10 = years % 10;
    const mod100 = years % 100;
    if (mod10 === 1 && mod100 !== 11) return 'год';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'года';
    return 'лет';
  };

  // Данные для примеров расчета (Program 2)
  const vehicleExamples = {
    scooter: {
      name: language === 'ru' ? 'скутера Honda Forza' : 'new scooter Honda Forza',
      purchasePrice: 183500,
      annualIncomeMin: 110000,
      annualIncomeMax: 160000,
      serviceYears: 4,
      sellPrice: 110000,
      insurancePerYear: 0,
    },
    car: {
      name: language === 'ru' ? 'автомобиля Toyota Yaris Ativ new' : 'Toyota Yaris Ativ new',
      purchasePrice: 500000,
      annualIncomeMin: 200000,
      annualIncomeMax: 280000,
      serviceYears: 6,
      sellPrice: 350000,
      insurancePerYear: 15000,
    }
  };

  const currentExample = vehicleExamples[selectedExample];
  const totalIncomeMin = currentExample.annualIncomeMin * currentExample.serviceYears;
  const totalIncomeMax = currentExample.annualIncomeMax * currentExample.serviceYears;
  const totalInsurance = currentExample.insurancePerYear * currentExample.serviceYears;
  
  // Доход инвестора (50% от дохода от аренды)
  const investorIncomeMin = totalIncomeMin * 0.5;
  const investorIncomeMax = totalIncomeMax * 0.5;
  
  // Общая чистая прибыль (до разделения)
  const totalNetProfitMin = totalIncomeMin + currentExample.sellPrice - currentExample.purchasePrice - totalInsurance;
  const totalNetProfitMax = totalIncomeMax + currentExample.sellPrice - currentExample.purchasePrice - totalInsurance;
  
  // Чистая прибыль инвестора (для скутера это 50% от общей прибыли, для авто - расчетная)
  const netProfitMin = selectedExample === 'scooter' 
    ? totalNetProfitMin * 0.5 
    : investorIncomeMin + currentExample.sellPrice - currentExample.purchasePrice - totalInsurance;
  const netProfitMax = selectedExample === 'scooter'
    ? totalNetProfitMax * 0.5
    : investorIncomeMax + currentExample.sellPrice - currentExample.purchasePrice - totalInsurance;
  
  // Средний доход от аренды в % годовых (общий)
  const avgAnnualReturnMin = (totalIncomeMin / currentExample.purchasePrice) * 100 / currentExample.serviceYears;
  const avgAnnualReturnMax = (totalIncomeMax / currentExample.purchasePrice) * 100 / currentExample.serviceYears;
  
  // Доход инвестора в % годовых
  const investorReturnMin = (investorIncomeMin / currentExample.purchasePrice) * 100 / currentExample.serviceYears;
  const investorReturnMax = (investorIncomeMax / currentExample.purchasePrice) * 100 / currentExample.serviceYears;
  
  // Чистый доход на инвестиции в % годовых (для автомобиля)
  const netReturnMin = (netProfitMin / currentExample.purchasePrice) * 100 / currentExample.serviceYears;
  const netReturnMax = (netProfitMax / currentExample.purchasePrice) * 100 / currentExample.serviceYears;

  return (
    <div>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={description} />
        <meta name="robots" content="index, follow" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta httpEquiv="Content-Language" content={language === 'ru' ? 'ru' : 'en'} />

        <meta property="og:type" content="website" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={currentUrl} />
        <meta property="og:site_name" content="Yellow Ride Rental co.,ltd" />
        <meta property="og:locale" content={locale} />
        <meta property="og:image" content={ogImage} />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={ogImage} />

        <link rel="canonical" href={pageLocale === 'ru' ? `${siteUrl}${currentPath}` : `${siteUrl}/en${currentPath}`} />
        <link rel="alternate" hrefLang="ru" href={`${siteUrl}${currentPath}`} />
        <link rel="alternate" hrefLang="en" href={`${siteUrl}/en${currentPath}`} />
        <link rel="alternate" hrefLang="x-default" href={`${siteUrl}${currentPath}`} />
        <meta name="theme-color" content="#14b8a6" />
      </Head>

      <div className={styles.container}>
        {/* Hero Section */}
        <section className={`${styles.section} ${styles.sectionWhite}`} style={{paddingBottom:'1rem'}}>
          <div className={styles.sectionContent}>
            <div className={styles.sectionHeader}>
              <h1 className={styles.sectionTitle}>
                {language === 'ru' ? 'Инвестиции в прокатный бизнес' : 'Invest in Rental Business'}
              </h1>
              <p className={styles.sectionSubtitle}>
                {language === 'ru'
                  ? 'Стабильный доход от аренды транспорта и развлечений на Пхукете'
                  : 'Stable income from vehicle and entertainment rentals in Phuket'}
              </p>
            </div>
          </div>
        </section>

        {/* About Company */}
        <section className={`${styles.section} ${styles.sectionGray}`} style={{paddingTop:'1rem'}}>
          <div className={styles.sectionContent}>
            <div className={investStyles.aboutCard}>
              <div className={investStyles.iconWrapper}>
                <Shield size={48} className={investStyles.icon} />
              </div>
              <h2 className={investStyles.cardTitle}>
                {language === 'ru' ? 'О нашей компании' : 'About our company'}
              </h2>
              <p className={investStyles.cardText}>
                {language === 'ru'
                  ? 'Yellow Rental работает на рынке Пхукета более 3 лет, предоставляя услуги аренды скутеров, автомобилей и игровых консолей. За это время мы построили стабильный бизнес с постоянным потоком клиентов и положительной репутацией.'
                  : 'Yellow Rental has been operating in Phuket for over 3 years, providing scooter, car and gaming console rentals. During this time, we have built a stable business with a steady flow of customers and a positive reputation.'}
              </p>
              <p className={investStyles.cardText}>
                {language === 'ru'
                  ? 'Мы приглашаем инвесторов для расширения автопарка и увеличения прибыли. Ваши инвестиции помогут нам развиваться, а вы получите стабильный пассивный доход.'
                  : 'We invite investors to expand our fleet and increase profits. Your investment will help us grow while you receive stable passive income.'}
              </p>
            </div>
          </div>
        </section>

        {/* Program Tabs */}
        <section className={`${styles.section} ${styles.sectionWhite}`}>
          <div className={styles.sectionContent}>
            <div className={investStyles.programTabs}>
              <button
                className={`${investStyles.tab} ${activeProgram === 'program1' ? investStyles.tabActive : ''}`}
                onClick={() => setActiveProgram('program1')}
              >
                {language === 'ru' ? 'Инвестиции в бизнес' : 'Business Investment'}
              </button>
              <button
                className={`${investStyles.tab} ${activeProgram === 'program2' ? investStyles.tabActive : ''}`}
                onClick={() => setActiveProgram('program2')}
              >
                {language === 'ru' ? 'Инвестиции в транспорт' : 'Vehicle Investment'}
              </button>
            </div>
          </div>
        </section>

        {/* Investment Terms */}
        <section className={`${styles.section} ${styles.sectionWhite}`} style={{paddingTop:'0'}}>
          <div className={styles.sectionContent} >
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>
                {language === 'ru' ? 'Условия инвестирования' : 'Investment Terms'}
              </h2>
            </div>
            
            {activeProgram === 'program1' ? (
              // Program 1: Current program
              <div className={investStyles.termsGrid1} >
                <div className={investStyles.termCard}>
                  <div className={investStyles.termIcon}>
                    <DollarSign size={32} />
                  </div>
                  <h3 className={investStyles.termTitle}>
                    {language === 'ru' ? 'Минимальная сумма' : 'Minimum Amount'}
                  </h3>
                  <p className={investStyles.termValue}>50,000 ฿</p>
                  <p className={investStyles.termDescription}>
                    {language === 'ru' ? 'Начните инвестировать с 50 тысяч батов' : 'Start investing from 50,000 THB'}
                  </p>
                </div>

                <div className={investStyles.termCard}>
                  <div className={investStyles.termIcon}>
                    <TrendingUp size={32} />
                  </div>
                  <h3 className={investStyles.termTitle}>
                    {language === 'ru' ? 'Доходность' : 'Annual Return'}
                  </h3>
                  <p className={investStyles.termValue}>
                    {language === 'ru' ? 'до 20%' : 'up to 20%'}
                  </p>
                  <p className={investStyles.termDescription}>
                    {language === 'ru' ? 'Годовых в тайских батах' : 'Per year in Thai Baht'}
                  </p>
                </div>

                <div className={investStyles.termCard}>
                  <div className={investStyles.termIcon}>
                    <Shield size={32} />
                  </div>
                  <h3 className={investStyles.termTitle}>
                    {language === 'ru' ? 'Надежность' : 'Security'}
                  </h3>
                  <p className={investStyles.termValue}>3+</p>
                  <p className={investStyles.termDescription}>
                    {language === 'ru' ? 'Лет успешной работы' : 'Years of operation'}
                  </p>
                </div>
              </div>
            ) : (
              // Program 2: Vehicle investment
              <div className={investStyles.termsGrid}>
                <div className={investStyles.termCard}>
                  <div className={investStyles.termIcon}>
                    <Car size={32} />
                  </div>
                  <h3 className={investStyles.termTitle}>
                    {language === 'ru' ? 'Покупка транспорта' : 'Vehicle Purchase'}
                  </h3>
                  <p className={investStyles.termDescription}>
                    {language === 'ru' 
                      ? 'Инвестор покупает транспорт, согласовав его с нами. Мы рекомендуем максимально конкурентный и выгодный транспорт, помогаем с приобретением и постановкой на учет.'
                      : 'The investor purchases a vehicle agreed with us. We recommend the most competitive and profitable vehicles, assist with purchase and registration.'}
                  </p>
                </div>

                <div className={investStyles.termCard}>
                  <div className={investStyles.termIcon}>
                    <Wrench size={32} />
                  </div>
                  <h3 className={investStyles.termTitle}>
                    {language === 'ru' ? 'Обслуживание' : 'Maintenance'}
                  </h3>
                  <p className={investStyles.termDescription}>
                    {language === 'ru' 
                      ? 'Мы берем транспорт на обслуживание: самостоятельно ищем клиентов, сдаем транспорт, осуществляем текущий и плановый ремонт, ремонт повреждений, оплату транспортного налога и обязательной страховки.'
                      : 'We take care of the vehicle: find clients, rent it out, perform maintenance and repairs, handle tax and insurance payments.'}
                  </p>
                </div>

                <div className={investStyles.termCard}>
                  <div className={investStyles.termIcon}>
                    <ArrowRightLeft size={32} />
                  </div>
                  <h3 className={investStyles.termTitle}>
                    {language === 'ru' ? 'Возврат транспорта' : 'Vehicle Return'}
                  </h3>
                  <p className={investStyles.termDescription}>
                    {language === 'ru' 
                      ? 'Спустя оговоренный срок возвращаем транспорт в том же состоянии с учетом естественного износа. При необходимости поможем с продажей транспорта.'
                      : 'After the agreed period, we return the vehicle in the same condition considering natural wear. We can help with vehicle sale if needed.'}
                  </p>
                </div>

                <div className={investStyles.termCard}>
                  <div className={investStyles.termIcon}>
                    <Percent size={32} />
                  </div>
                  <h3 className={investStyles.termTitle}>
                    {language === 'ru' ? 'Разделение дохода' : 'Revenue Share'}
                  </h3>
                  <p className={investStyles.termValue}>
                    {language === 'ru' ? '50% / 50%' : '50% / 50%'}
                  </p>
                  <p className={investStyles.termDescription}>
                    {language === 'ru' 
                      ? 'Доход от аренды транспорта делится поровну между инвестором и компанией'
                      : 'Rental income is shared equally between investor and company'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Calculator */}
        <section className={`${styles.section} ${styles.sectionGray}`}>
          <div className={styles.sectionContent}>
            {activeProgram === 'program1' ? (
              // Program 1 Calculator
              <div className={investStyles.calculatorCard}>
                <div className={investStyles.calculatorHeader}>
                  <Calculator size={32} className={investStyles.calculatorIcon} />
                  <h2 className={investStyles.calculatorTitle}>
                    {language === 'ru' ? 'Калькулятор доходности' : 'Return Calculator'}
                  </h2>
                </div>

                <div className={investStyles.calculatorBody}>
                  <div className={investStyles.inputGroup}>
                    <label className={investStyles.inputLabel}>
                      {language === 'ru' ? 'Сумма инвестиций (฿)' : 'Investment Amount (฿)'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="10000"
                      value={inputValue}
                      onChange={handleAmountChange}
                      className={`${investStyles.input} ${!isValidAmount ? investStyles.inputError : ''}`}
                      placeholder="50000"
                    />
                    {!isValidAmount ? (
                      <p className={investStyles.inputWarning}>
                        {language === 'ru' 
                          ? `⚠️ Минимальная сумма инвестиций — 50,000 ฿` 
                          : `⚠️ Minimum investment amount is 50,000 ฿`}
                      </p>
                    ) : (
                      <p className={investStyles.inputHint}>
                        {language === 'ru' ? 'Минимум 50,000 ฿' : 'Minimum 50,000 ฿'}
                      </p>
                    )}
                  </div>

                  <div className={investStyles.resultsGrid}>
                    <div className={investStyles.resultCard}>
                      <p className={investStyles.resultLabel}>
                        {language === 'ru' ? 'Доход в год' : 'Annual Income'}
                      </p>
                      <p className={investStyles.resultValue}>
                        {Math.round(annualReturn).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} ฿
                      </p>
                    </div>

                    <div className={investStyles.resultCard}>
                      <p className={investStyles.resultLabel}>
                        {language === 'ru' ? 'Доход в месяц' : 'Monthly Income'}
                      </p>
                      <p className={investStyles.resultValue}>
                        {Math.round(monthlyReturn).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} ฿
                      </p>
                    </div>

                    <div className={investStyles.resultCard}>
                      <p className={investStyles.resultLabel}>
                        {language === 'ru' ? 'Доход в день' : 'Daily Income'}
                      </p>
                      <p className={investStyles.resultValue}>
                        {Math.round(dailyReturn).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} ฿
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              // Program 2 Calculator - Examples
              <div className={investStyles.calculatorCard}>
                <div className={investStyles.calculatorHeader}>
                  <Calculator size={32} className={investStyles.calculatorIcon} />
                  <h2 className={investStyles.calculatorTitle}>
                    {language === 'ru' ? 'Примеры расчетов' : 'Calculation Examples'}
                  </h2>
                </div>

                <div className={investStyles.calculatorBody}>
                  {/* Vehicle type selector */}
                  <div className={investStyles.exampleTabs}>
                    <button
                      className={`${investStyles.exampleTab} ${selectedExample === 'scooter' ? investStyles.exampleTabActive : ''}`}
                      onClick={() => setSelectedExample('scooter')}
                    >
                      {language === 'ru' ? 'Скутер' : 'Scooter'}
                    </button>
                    <button
                      className={`${investStyles.exampleTab} ${selectedExample === 'car' ? investStyles.exampleTabActive : ''}`}
                      onClick={() => setSelectedExample('car')}
                    >
                      {language === 'ru' ? 'Автомобиль' : 'Car'}
                    </button>
                  </div>

                  {/* Vehicle name */}
                  <div className={investStyles.exampleTitle}>
                    <Car size={24} />
                    <h3>{language === 'ru' ? `Покупка ${currentExample.name}` : `Purchase of new ${currentExample.name}`}</h3>
                  </div>

                  {/* Calculation results */}
                  <div className={investStyles.exampleResults}>
                    <div className={investStyles.exampleRow}>
                      <span className={investStyles.exampleLabel}>
                        {language === 'ru' ? 'Стоимость покупки' : 'Purchase price'}
                      </span>
                      <span className={investStyles.exampleValue}>
                        {currentExample.purchasePrice.toLocaleString('ru-RU')} ฿
                      </span>
                    </div>

                    {currentExample.insurancePerYear > 0 && (
                      <div className={investStyles.exampleRow}>
                        <span className={investStyles.exampleLabel}>
                          {language === 'ru' ? 'Страховка автомобиля на год' : 'Car insurance per year'}
                        </span>
                        <span className={investStyles.exampleValue}>
                          {currentExample.insurancePerYear.toLocaleString('ru-RU')} ฿
                        </span>
                      </div>
                    )}

                    <div className={investStyles.exampleRow}>
                      <span className={investStyles.exampleLabel}>
                        {language === 'ru' ? 'Общий доход от аренды в год' : 'Total rental income per year'}
                      </span>
                      <span className={investStyles.exampleValue}>
                        {currentExample.annualIncomeMin.toLocaleString('ru-RU')} - {currentExample.annualIncomeMax.toLocaleString('ru-RU')} ฿
                      </span>
                    </div>

                    <div className={investStyles.exampleRow}>
                      <span className={investStyles.exampleLabel}>
                        {language === 'ru' ? 'Срок службы до продажи (рекомендуемый)' : 'Service life until sale (recommended)'}
                      </span>
                      <span className={investStyles.exampleValue}>
                        {currentExample.serviceYears} {getYearWord(currentExample.serviceYears)}
                      </span>
                    </div>

                    <div className={investStyles.exampleRow}>
                      <span className={investStyles.exampleLabel}>
                        {language === 'ru' ? 'Общий доход за период' : 'Total income over period'}
                      </span>
                      <span className={investStyles.exampleValue}>
                        {totalIncomeMin.toLocaleString('ru-RU')} - {totalIncomeMax.toLocaleString('ru-RU')} ฿
                      </span>
                    </div>

                    {currentExample.insurancePerYear > 0 && (
                      <div className={investStyles.exampleRow}>
                        <span className={investStyles.exampleLabel}>
                          {language === 'ru' ? 'Расходы на страховку за период' : 'Insurance costs over period'}
                        </span>
                        <span className={investStyles.exampleValue}>
                          {totalInsurance.toLocaleString('ru-RU')} ฿
                        </span>
                      </div>
                    )}

                    <div className={investStyles.exampleRow}>
                      <span className={investStyles.exampleLabel}>
                        {language === 'ru' 
                          ? `Продажа ${currentExample.name} через ${currentExample.serviceYears} ${getYearWord(currentExample.serviceYears)}`
                          : `Sale of ${currentExample.name} after ${currentExample.serviceYears} years`}
                      </span>
                      <span className={investStyles.exampleValue}>
                        {currentExample.sellPrice.toLocaleString('ru-RU')} ฿
                      </span>
                    </div>

                    {selectedExample === 'scooter' ? (
                      <>
                        <div className={investStyles.exampleRow}>
                          <span className={investStyles.exampleLabel}>
                            {language === 'ru' ? 'Чистая прибыль за 4 года' : 'Net profit over 4 years'}
                          </span>
                          <span className={`${investStyles.exampleValue} ${investStyles.exampleValueHighlight}`}>
                            {Math.round(totalNetProfitMin).toLocaleString('ru-RU')} - {Math.round(totalNetProfitMax).toLocaleString('ru-RU')} ฿
                          </span>
                        </div>

                        <div className={investStyles.exampleRow}>
                          <span className={investStyles.exampleLabel}>
                            {language === 'ru' ? 'Средний доход от аренды в процентах годовых' : 'Average rental income per year (%)'}
                          </span>
                          <span className={investStyles.exampleValue}>
                            {Math.round(avgAnnualReturnMin)}% - {Math.round(avgAnnualReturnMax)}%
                          </span>
                        </div>

                        <div className={investStyles.exampleRow}>
                          <span className={investStyles.exampleLabel}>
                            {language === 'ru' ? 'Доход инвестора' : 'Investor income'}
                          </span>
                          <span className={`${investStyles.exampleValue} ${investStyles.exampleValueHighlight}`}>
                            {Math.round(investorReturnMin)}% - {Math.round(investorReturnMax)}% {language === 'ru' ? 'годовых' : 'per year'}
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className={investStyles.exampleRow}>
                          <span className={investStyles.exampleLabel}>
                            {language === 'ru' ? 'Чистая прибыль инвестора за 6 лет за вычетом комиссии сервиса' : 'Investor net profit over 6 years after service fee'}
                          </span>
                          <span className={`${investStyles.exampleValue} ${investStyles.exampleValueHighlight}`}>
                            {Math.round(netProfitMin).toLocaleString('ru-RU')} - {Math.round(netProfitMax).toLocaleString('ru-RU')} ฿
                          </span>
                        </div>

                        <div className={investStyles.exampleRow}>
                          <span className={investStyles.exampleLabel}>
                            {language === 'ru' ? 'Чистый доход на инвестиции в % годовых' : 'Net return on investment per year (%)'}
                          </span>
                          <span className={`${investStyles.exampleValue} ${investStyles.exampleValueHighlight}`}>
                            {Math.round(netReturnMin)}% - {Math.round(netReturnMax)}%
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* CTA Section */}
        <section className={`${styles.section} ${styles.sectionWhite}`}>
          <div className={styles.sectionContent}>
            <div className={investStyles.ctaCard}>
              <h2 className={investStyles.ctaTitle}>
                {language === 'ru' ? 'Готовы начать инвестировать?' : 'Ready to start investing?'}
              </h2>
              <p className={investStyles.ctaText}>
                {language === 'ru'
                  ? 'Свяжитесь с нами для получения подробной информации об условиях инвестирования и ответов на ваши вопросы.'
                  : 'Contact us for detailed information about investment terms and answers to your questions.'}
              </p>
              <Link href="/contacts" className={investStyles.ctaButton}>
                <MessageCircle size={20} />
                {language === 'ru' ? 'Связаться с нами' : 'Contact us'}
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

