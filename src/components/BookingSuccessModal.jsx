'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useRouter } from 'next/router';
import { X, CheckCircle, CreditCard, Phone, FileText, ExternalLink, Wallet} from 'lucide-react';
import { api } from '../utils/api';
import styles from './BookingSuccessModal.module.css';

const BookingSuccessModal = ({ 
  isOpen, 
  onClose, 
  bookingInfo 
}) => {
  const { language } = useLanguage();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  // Убеждаемся, что компонент смонтирован на клиенте
  useEffect(() => {
    setMounted(true);
  }, []);

  // Отправляем сообщение в Telegram и очищаем localStorage при открытии модального окна
  useEffect(() => {
    console.log("Букинг инфо:", bookingInfo);
    if (isOpen && bookingInfo) {
      // Очищаем localStorage от найденных скутеров
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.includes('scooters') || key.includes('search') || key.includes('bikes'))) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(key => localStorage.removeItem(key));
      console.log('LocalStorage cleared for new search');

      const sendTelegramNotification = async () => {
        try {
          await api.sendTelegramMessage(bookingInfo);
          console.log('Telegram notification sent successfully');
        } catch (error) {
          console.error('Failed to send Telegram notification:', error);
          // Не показываем ошибку пользователю, так как это не критично для UX
        }
      };

      sendTelegramNotification();
    }
  }, [isOpen, bookingInfo]);

  // Блокируем прокрутку страницы при открытии модального окна
//   useEffect(() => {
//     console.log("Данные модального окна:", bookingInfo);
//     if (isOpen) {
//       document.body.style.overflow = 'hidden';
//       document.body.style.position = 'fixed';
//       document.body.style.width = '100%';
//       document.body.style.height = '100%';
//     } else {
//       document.body.style.overflow = '';
//       document.body.style.position = '';
//       document.body.style.width = '';
//       document.body.style.height = '';
//     }

//     return () => {
//       document.body.style.overflow = '';
//       document.body.style.position = '';
//       document.body.style.width = '';
//       document.body.style.height = '';
//     };
//   }, [isOpen]);

  if (!mounted || !isOpen) return null;

  // Функция для проверки, является ли дата аренды послезавтра или позже
  const isStartDateDayAfterTomorrow = () => {
    if (!bookingInfo?.startDate) return false;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const dayAfterTomorrow = new Date(today);
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
    
    const rentalStartDate = new Date(bookingInfo.startDate);
    rentalStartDate.setHours(0, 0, 0, 0);
    
    // Возвращаем true, если дата аренды >= послезавтра
    return rentalStartDate >= dayAfterTomorrow;
  };

  // Функция для получения правильного названия места доставки
  const getDeliveryLocationName = (locationValue) => {
    const deliveryOptions = [
      { value: 'self-pickup', label: language === 'ru' ? 'Сам заберу' : 'Self Pickup' },
      { value: 'kathu', label: language === 'ru' ? 'Кату' : 'Kathu' },
      { value: 'phuket-town', label: language === 'ru' ? 'Пхукет город' : 'Phuket town' },
      { value: 'patong', label: language === 'ru' ? 'Патонг' : 'Patong' },
      { value: 'ko-kaeo', label: language === 'ru' ? 'Кох Кай' : 'Ko Kaeo' },
      { value: 'wichit', label: language === 'ru' ? 'Вичит' : 'Wichit' },
      { value: 'karon', label: language === 'ru' ? 'Карон' : 'Karon' },
      { value: 'kamala', label: language === 'ru' ? 'Камала' : 'Kamala' },
      { value: 'chalong', label: language === 'ru' ? 'Чалонг' : 'Chalong' },
      { value: 'kata', label: language === 'ru' ? 'Ката' : 'Kata' },
      { value: 'rawai', label: language === 'ru' ? 'Равай' : 'Rawai' },
      { value: 'surin', label: language === 'ru' ? 'Сурин' : 'Surin' },
      { value: 'bang-tao', label: language === 'ru' ? 'Банг Тао' : 'Bang Tao' },
      { value: 'nai-harn', label: language === 'ru' ? 'Най Харн' : 'Nai Harn' },
      { value: 'bang-tao-north', label: language === 'ru' ? 'Север Банг Тао' : 'Bang Tao North' },
      { value: 'thalang', label: language === 'ru' ? 'Таланг' : 'Thalang' },
      { value: 'pa-klok', label: language === 'ru' ? 'Паклок' : 'Pa Klok' },
      { value: 'nai-thon', label: language === 'ru' ? 'Найтон' : 'Nai Thon' },
      { value: 'airport', label: language === 'ru' ? 'Аэропорт' : 'Airport' },
      { value: 'mai-khao', label: language === 'ru' ? 'Май Кхао' : 'Mai Khao' },
      { value: 'beyond-airport', label: language === 'ru' ? 'За аэропортом' : 'Beyond the airport' }
    ];

    const option = deliveryOptions.find(opt => opt.value === locationValue);
    return option ? option.label : locationValue;
  };

  const handleClose = () => {
    onClose();
    // Переходим на главную страницу при закрытии модального окна
    router.push('/');
  };

  const handleContactsClick = () => {
    router.push('/contacts');
    onClose(); // Не переходим на главную, так как уже переходим на контакты
  };

  const modalContent = (
    <div className={styles.overlay} onClick={handleClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.successIcon}>
            <CheckCircle className={styles.icon} />
          </div>
          <h2 className={styles.title}>
            {language === 'ru' ? `Бронирование ${bookingInfo?.itemName} подтверждено!` : `Booking ${bookingInfo?.itemName} confirmed!`}
          </h2>
          {/* <button onClick={handleClose} className={styles.closeButton}>
            <X className={styles.closeIcon} />
          </button> */}
        </div>

        {/* Content */}
        <div className={styles.content}>
          {/* Booking Info */}
            <div className={styles.bookingInfo} style={{paddingBottom: '0rem'}}>
              <h3 className={styles.itemName}>
                {language === 'ru' ? 'Детали бронирования:' : 'Booking details:'}
              </h3>
              
              <div className={styles.bookingDetails}>
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>
                    {language === 'ru' ? 'Дата и время получения:' : 'Pickup date and time:'}
                  </span>
                  <span className={styles.detailValue}>
                    {bookingInfo?.startDate && bookingInfo?.startTime 
                      ? `${new Date(bookingInfo.startDate).toLocaleDateString('ru-RU')} в ${bookingInfo.startTime}`
                      : 'Не указано'
                    }
                  </span>
                </div>
                
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>
                    {language === 'ru' ? 'Дата и время возврата:' : 'Return date and time:'}
                  </span>
                  <span className={styles.detailValue}>
                    {bookingInfo?.endDate && bookingInfo?.endTime 
                      ? `${new Date(bookingInfo.endDate).toLocaleDateString('ru-RU')} в ${bookingInfo.endTime}`
                      : 'Не указано'
                    }
                  </span>
                </div>

                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>
                    {language === 'ru' ? 'Место получения:' : 'Pickup location:'}
                  </span>
                  <span className={styles.detailValue}>
                    {bookingInfo?.deliveryLocation 
                      ? getDeliveryLocationName(bookingInfo.deliveryLocation)
                      : 'Не указано'
                    }
                    {bookingInfo?.deliveryAddress && (
                      <span>, {bookingInfo.deliveryAddress}</span>
                    )}
                  </span>
                </div>
              </div>
              </div>
              <div className={styles.bookingInfo}>
              <h3 className={styles.itemName}>
                {language === 'ru' ? 'Стоимость аренды, депозит:' : 'Rental cost, deposit:'}
              </h3>
              <div className={styles.priceInfo}>
                <div className={styles.priceRow}>
                  <span className={styles.priceLabel}>
                    {language === 'ru' ? 'Стоимость аренды с доставкой:' : 'Rental price with delivery:'}
                  </span>
                  <span className={styles.priceValue}>
                    {bookingInfo?.rentalAmount && `${parseInt(bookingInfo.rentalAmount)+parseInt(bookingInfo.deliveryAmount)} THB`}
                  </span>
                </div>
                
                <div className={styles.priceRow}>
                  <span className={styles.priceLabel}>
                    {language === 'ru' ? 'Депозит:' : 'Deposit:'}
                  </span>
                  <span className={styles.priceValue}>
                    {bookingInfo.deposit} THB
                  </span>
                </div>
              </div>
            </div>

          {/* Payment Info */}
          
          <div className={styles.paymentInfo}>
            {isStartDateDayAfterTomorrow() && (
              <div className={styles.infoSection}>
                <Wallet className={styles.sectionIcon} />
                <div className={styles.sectionContent}>
                  <h4 className={styles.sectionTitle}>
                    {language === 'ru' ? 'Предоплата' : 'Prepayment'}
                  </h4>
                  <p className={styles.sectionText}>
                    {language === 'ru' 
                      ? 'Чтобы подтвердить бронирование, мы просим вас внести предоплату в размере 5000 рублей. В ближайшее время мы свяжемся с Вами для подтверждения бронирования и внесения предоплаты.'
                      : 'To confirm the booking, we ask you to make a prepayment of $150. In the near future we will contact You to confirm the booking and make the payment.'
                    }
                  </p>
                </div>
              </div>
            )}
            <div className={styles.infoSection}>
              <CreditCard className={styles.sectionIcon} />
              <div className={styles.sectionContent}>
                <h4 className={styles.sectionTitle}>
                  {language === 'ru' ? 'Оплата' : 'Payment'}
                </h4>
                <p className={styles.sectionText}>
                  {language === 'ru' 
                    ? `Оплата стоимости аренды и депозита производится после получения ${bookingInfo?.itemName?.toLowerCase() || 'скутера'}. Оплату можно внести любой удобной валютой.`
                    : `Payment of the rental cost and deposit is made after receiving the ${bookingInfo?.itemName?.toLowerCase() || 'scooter'}. Payment can be made in any convenient currency.`
                  }
                </p>
              </div>
            </div>

            <div className={styles.infoSection}>
              <Phone className={styles.sectionIcon} />
              <div className={styles.sectionContent}>
                <h4 className={styles.sectionTitle}>
                  {language === 'ru' ? 'Связь с вами' : 'Contact with you'}
                </h4>
                <p className={styles.sectionText}>
                  {language === 'ru' 
                    ? `Накануне получения ${bookingInfo?.itemName?.toLowerCase() || 'скутера'} мы свяжемся с вами, чтобы получить данные для составления договора.`
                    : `On the eve of receiving the ${bookingInfo?.itemName?.toLowerCase() || 'scooter'}, we will contact you to get the data for drawing up the contract.`
                  }
                </p>
              </div>
            </div>

            {/* <div className={styles.infoSection}>
              <FileText className={styles.sectionIcon} />
              <div className={styles.sectionContent}>
                <h4 className={styles.sectionTitle}>
                  {language === 'ru' ? 'Договор' : 'Contract'}
                </h4>
                <p className={styles.sectionText}>
                  {language === 'ru' 
                    ? 'Мы подготовим договор аренды с учетом всех ваших пожеланий и условий.'
                    : 'We will prepare a rental agreement taking into account all your wishes and conditions.'
                  }
                </p>
              </div>
            </div> */}
          </div>

          {/* Contacts Link */}
          <div className={styles.contactsSection}>
            <p className={styles.contactsText}>
              {language === 'ru' 
                ? 'По любым вопросам вы можете обратиться к нам:'
                : 'For any questions, you can contact us:'
              }
            </p>
            <button 
              onClick={handleContactsClick}
              className={styles.contactsButton}
            >
              <ExternalLink className={styles.buttonIcon} />
              <span>
                {language === 'ru' ? 'Связаться с нами' : 'Contact us'}
              </span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <button onClick={handleClose} className={styles.closeModalButton}>
            {language === 'ru' ? 'Закрыть' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default BookingSuccessModal;
