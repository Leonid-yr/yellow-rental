'use client';

import { useLanguage } from '../contexts/LanguageContext';
import { getTranslation } from '../locales/translations';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { ArrowUp } from 'lucide-react';
import Link from 'next/link';
import styles from './Footer.module.css';

const Footer = () => {
  const { language } = useLanguage();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setIsLoggedIn(!!user);
    });
    return () => unsub();
  }, []);

  // Определяем, показывать ли кнопку "К бронированию"
  const shouldShowBookingButton = () => {
    const currentPath = router.pathname;
    return currentPath === '/scooter' || currentPath === '/scooters';
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const footerLinks = [
    {
      href: '/scooters',
      label: getTranslation(language, 'scooters'),
      isActive: router.pathname === '/scooters'
    },
    {
      href: '/cars',
      label: language === 'ru' ? 'Автомобили' : 'Cars',
      isActive: router.pathname === '/cars'
    },
    {
      href: '/playstation',
      label: 'PlayStation 5',
      isActive: router.pathname === '/playstation'
    },
    {
      href: isLoggedIn ? '/agent' : '/partners',
      label: isLoggedIn
        ? (language === 'ru' ? 'Личный кабинет' : 'Dashboard')
        : (language === 'ru' ? 'Партнерская программа' : 'Partner Program'),
      isActive: isLoggedIn ? router.pathname === '/agent' : router.pathname === '/partners'
    },
    ...(!isLoggedIn ? [{
      href: '/vehicle-rental',
      label: language === 'ru' ? 'Сдать транспорт' : 'Rent Vehicle',
      isActive: router.pathname === '/vehicle-rental'
    }] : []),
    {
      href: '/investments',
      label: language === 'ru' ? 'Инвестиции' : 'Investments',
      isActive: router.pathname === '/investments'
    },
    {
      href: '/contacts',
      label: getTranslation(language, 'contact'),
      isActive: router.pathname === '/contacts'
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
                <Link
                  key={link.href}
                  href={link.href}
                  className={`${styles.footerLink} ${link.isActive ? styles.footerLinkActive : ''}`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Back to Top Button - только на главной и странице скутеров */}
          {shouldShowBookingButton() && (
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
          )}
        </div>

        {/* Copyright */}
        <div className={styles.copyright}>
          <p className={styles.copyrightText}>
            © 2025 Yellow Ride Rental co.,ltd. {language === 'ru' ? 'Все права защищены.' : 'All rights reserved.'}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
