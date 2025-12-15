'use client';

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, MessageCircle, Send, Facebook, Instagram, Users } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import styles from './CarBookingModal.module.css';

const CarBookingModal = ({ isOpen, onClose, carData }) => {
  const { language } = useLanguage();
  const modalRef = useRef(null);
  const [mounted, setMounted] = useState(false);

  // Устанавливаем флаг mounted после монтирования компонента
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        onClose();
      }
    };

    const handleEscapeKey = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const handleWheel = (event) => {
      event.preventDefault();
    };

    const handleTouchMove = (event) => {
      event.preventDefault();
    };

    if (isOpen) {
      // Блокируем скроллинг
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
      document.body.style.height = '100%';
      document.body.classList.add('modal-open');
      
      // Добавляем обработчики событий
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscapeKey);
      document.addEventListener('wheel', handleWheel, { passive: false });
      document.addEventListener('touchmove', handleTouchMove, { passive: false });
    }

    return () => {
      // Восстанавливаем скроллинг
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
      document.body.style.height = '';
      document.body.classList.remove('modal-open');
      
      // Удаляем обработчики событий
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscapeKey);
      document.removeEventListener('wheel', handleWheel);
      document.removeEventListener('touchmove', handleTouchMove);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  const bikeData = carData?.addBike || {};
  const carName = `${bikeData.brand || ''} ${bikeData.model || ''}`.trim();

  const contacts = [
    {
      name: 'WhatsApp',
      description: language === 'ru' ? 'Сообщения и звонки' : 'Messages and calls',
      icon: <MessageCircle size={20} />,
      url: 'https://api.whatsapp.com/send/?phone=66917957833&text&type=phone_number&app_absent=0',
      color: '#25D366'
    },
    {
      name: 'Telegram',
      description: language === 'ru' ? 'Голосовые вызовы и сообщения' : 'Messages and voice calls',
      icon: <Send size={20} />,
      url: 'https://t.me/yellow_rental',
      color: '#0088cc'
    },
    {
      name: 'Messenger',
      description: language === 'ru' ? 'Общение через Facebook' : 'Chat via Facebook',
      icon: <Facebook size={20} />,
      url: 'https://m.me/yellowbike.phuket',
      color: '#0078FF'
    },
    {
      name: 'Instagram',
      description: language === 'ru' ? 'Написать в Директ' : 'Send a DM',
      icon: <Instagram size={20} />,
      url: 'https://instagram.com/rent.motorbike.phuket/',
      color: '#E4405F'
    },
    // {
    //   name: 'VK',
    //   description: language === 'ru' ? 'Наша группа ВКонтакте' : 'Our VK group',
    //   icon: <Users size={20} />,
    //   url: 'https://vk.com',
    //   color: '#4C75A3'
    // }
  ];

  const modalContent = (
    <div className={styles.overlay}>
      <div className={styles.modal} ref={modalRef}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>
            {language === 'ru' ? 'Бронирование автомобиля' : 'Car Booking'}
          </h2>
          <button className={styles.closeButton} onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className={styles.modalContent}>
          <div className={styles.carInfo}>
            <h3 className={styles.carName}>{carName}</h3>
            <p className={styles.bookingText}>
              {language === 'ru' 
                ? 'Для бронирования автомобиля напишите нам удобным для Вас способом, сообщите сроки и марку автомобиля который Вы хотите забронировать.'
                : 'To book a car, contact us in any convenient way and let us know the dates and car model you want to book.'
              }
            </p>
          </div>

          <div className={styles.contactsSection}>
            <h3 className={styles.contactsTitle}>
              {language === 'ru' ? 'Наши контакты' : 'Our Contacts'}
            </h3>
            <div className={styles.contactsGrid}>
              {contacts.map((contact, index) => (
                <a
                  key={index}
                  href={contact.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.contactCard}
                  style={{ '--contact-color': contact.color }}
                >
                  <div className={styles.contactIcon}>{contact.icon}</div>
                  <div className={styles.contactInfo}>
                    <h4 className={styles.contactName}>{contact.name}</h4>
                    <p className={styles.contactDescription}>{contact.description}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default CarBookingModal;
