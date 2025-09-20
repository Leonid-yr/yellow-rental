'use client';

import { useLanguage } from '../contexts/LanguageContext';
import { getTranslation } from '../locales/translations';
import { ArrowUp } from 'lucide-react';
import styles from './Footer.module.css';

const Footer = () => {
  const { language } = useLanguage();

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const footerLinks = [
    {
      key: 'contacts',
      label: language === 'ru' ? 'Контакты' : 'Contacts'
    },
    {
      key: 'articles',
      label: language === 'ru' ? 'Статьи и новости' : 'Articles & News'
    },
    {
      key: 'howWeWork',
      label: language === 'ru' ? 'Как мы работаем' : 'How We Work'
    },
    {
      key: 'investments',
      label: language === 'ru' ? 'Инвестиции' : 'Investments'
    }
  ];

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.footerContent}>
          {/* Links Section */}
          <div className={styles.linksSection}>
            <nav className={styles.footerNav}>
              {footerLinks.map((link) => (
                <a
                  key={link.key}
                  href={`#${link.key}`}
                  className={styles.footerLink}
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Back to Top Button */}
          <div className={styles.backToTopSection}>
            <button
              onClick={scrollToTop}
              className={styles.backToTopButton}
              title={language === 'ru' ? 'К бронированию' : 'To Booking'}
            >
              <ArrowUp className={styles.backToTopIcon} />
              <span className={styles.backToTopText}>
                {language === 'ru' ? 'К бронированию' : 'To Booking'}
              </span>
            </button>
          </div>
        </div>

        {/* Copyright */}
        <div className={styles.copyright}>
          <p className={styles.copyrightText}>
            © 2024 {getTranslation(language, 'companyName')}. {language === 'ru' ? 'Все права защищены.' : 'All rights reserved.'}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
