'use client';

import { useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { X, FileText, Shield, DollarSign, Car, AlertTriangle } from 'lucide-react';
import styles from './TermsOfServiceModal.module.css';

const TermsOfServiceModal = ({ isOpen, onClose }) => {
  const { language } = useLanguage();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
      document.body.style.height = '100%';
    } else {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
      document.body.style.height = '';
    }

    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
      document.body.style.height = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerContent}>
            <div className={styles.headerIcon}>
              <FileText size={24} />
            </div>
            <div className={styles.headerText}>
              <h2 className={styles.title}>
                {language === 'ru' ? 'Условия сервиса' : 'Terms of Service'}
              </h2>
              <p className={styles.subtitle}>
                {language === 'ru' 
                  ? 'Условия предоставления услуг по аренде транспортных средств'
                  : 'Terms for vehicle rental services'
                }
              </p>
            </div>
          </div>
          <button onClick={onClose} className={styles.closeBtn}>
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className={styles.content}>
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <FileText size={20} className={styles.sectionIcon} />
              <h3 className={styles.sectionTitle}>
                {language === 'ru' ? '1. Общие положения' : '1. General Provisions'}
              </h3>
            </div>
            <div className={styles.sectionText}>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'Настоящие правила регулируют процесс регистрации владельцев транспортных средств, размещения их на платформе компании Yellow Ride Rental co.,ltd и сдачи в аренду через данный сервис.'
                  : 'These rules govern the process of registering vehicle owners, placing them on the Yellow Ride Rental co.,ltd platform and renting them through this service.'
                }
              </p>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'Компания Yellow Ride Rental co.,ltd выступает посредником между владельцами транспортных средств и арендаторами, обеспечивая организацию и сопровождение сделок аренды.'
                  : 'Yellow Ride Rental co.,ltd acts as an intermediary between vehicle owners and renters, providing organization and support for rental transactions.'
                }
              </p>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'Размещение транспортных средств на платформе разрешено только зарегистрированным пользователям, являющимся их законными владельцами.'
                  : 'Placing vehicles on the platform is only allowed for registered users who are their legal owners.'
                }
              </p>
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <Shield size={20} className={styles.sectionIcon} />
              <h3 className={styles.sectionTitle}>
                {language === 'ru' ? '2. Регистрация владельца' : '2. Owner Registration'}
              </h3>
            </div>
            <div className={styles.sectionText}>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'Для размещения транспортного средства необходимо зарегистрироваться в системе в качестве владельца транспорта.'
                  : 'To place a vehicle, you must register in the system as a vehicle owner.'
                }
              </p>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'После регистрации пользователь должен:'
                  : 'After registration, the user must:'
                }
              </p>
              <ul className={styles.list}>
                <li>
                  {language === 'ru' 
                    ? 'Заполнить личные данные;'
                    : 'Fill in personal data;'
                  }
                </li>
                <li>
                  {language === 'ru' 
                    ? 'Загрузить фотографию заграничного паспорта;'
                    : 'Upload a photo of the foreign passport;'
                  }
                </li>
              </ul>
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <Car size={20} className={styles.sectionIcon} />
              <h3 className={styles.sectionTitle}>
                {language === 'ru' ? '3. Добавление транспортного средства' : '3. Adding a Vehicle'}
              </h3>
            </div>
            <div className={styles.sectionText}>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'После регистрации владелец может добавить одно или несколько транспортных средств.'
                  : 'After registration, the owner can add one or more vehicles.'
                }
              </p>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'Для каждого транспортного средства необходимо указать:'
                  : 'For each vehicle, you must specify:'
                }
              </p>
              <ul className={styles.list}>
                <li>
                  {language === 'ru' 
                    ? 'Тип транспорта (автомобиль / мотоцикл / скутер);'
                    : 'Type of transport (car / motorcycle / scooter);'
                  }
                </li>
                <li>
                  {language === 'ru' 
                    ? 'Технические характеристики (марка, модель, год выпуска, объём двигателя и т. д.);'
                    : 'Technical specifications (brand, model, year of manufacture, engine capacity, etc.);'
                  }
                </li>
                <li>
                  {language === 'ru' 
                    ? 'Копию Green Book (для мотоциклов/скутеров) или Blue Book (для автомобилей), где владелец зарегистрирован как собственник;'
                    : 'A copy of the Green Book (for motorcycles/scooters) or Blue Book (for cars), where the owner is registered as the owner;'
                  }
                </li>
                <li>
                  {language === 'ru' 
                    ? 'От 1 до 10 фотографий транспортного средства.'
                    : 'From 1 to 10 photos of the vehicle.'
                  }
                </li>
              </ul>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'К размещению допускаются только транспортные средства:'
                  : 'Only the following vehicles are allowed for placement:'
                }
              </p>
              <ul className={styles.list}>
                <li>
                  {language === 'ru' 
                    ? 'Любые автомобили;'
                    : 'Any cars;'
                  }
                </li>
                <li>
                  {language === 'ru' 
                    ? 'Скутеры или мотоциклы с объёмом двигателя от 300 см³;'
                    : 'Scooters or motorcycles with engine capacity from 300 cm³;'
                  }
                </li>
                <li>
                  {language === 'ru' 
                    ? 'В полностью исправном техническом состоянии;'
                    : 'In fully working technical condition;'
                  }
                </li>
                <li>
                  {language === 'ru' 
                    ? 'С действующим налогом и страховкой (не просроченными).'
                    : 'With valid tax and insurance (not expired).'
                  }
                </li>
              </ul>
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <Shield size={20} className={styles.sectionIcon} />
              <h3 className={styles.sectionTitle}>
                {language === 'ru' ? '4. Требования к страховке' : '4. Insurance Requirements'}
              </h3>
            </div>
            <div className={styles.sectionText}>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'Для автомобилей обязательна страховка первого класса с полным покрытием, допускающая аренду транспортного средства.'
                  : 'For cars, first-class insurance with full coverage that allows vehicle rental is mandatory.'
                }
              </p>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'Срок действия страховки должен полностью покрывать период аренды.'
                  : 'The insurance validity period must fully cover the rental period.'
                }
              </p>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'Если у владельца отсутствует страховка соответствующего типа, компания может помочь с её оформлением.'
                  : 'If the owner does not have insurance of the appropriate type, the company can help with its registration.'
                }
              </p>
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <DollarSign size={20} className={styles.sectionIcon} />
              <h3 className={styles.sectionTitle}>
                {language === 'ru' ? '5. Указание цен на аренду' : '5. Setting Rental Prices'}
              </h3>
            </div>
            <div className={styles.sectionText}>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'Владелец самостоятельно устанавливает стоимость аренды на календарный год.'
                  : 'The owner independently sets the rental cost for the calendar year.'
                }
              </p>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'При сезонных колебаниях цен можно разделить календарный год на периоды и указать отдельные тарифы для каждого периода.'
                  : 'With seasonal price fluctuations, the calendar year can be divided into periods and separate rates can be specified for each period.'
                }
              </p>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'При формировании цен владелец обязан учитывать комиссию компании — 30% от стоимости аренды.'
                  : 'When forming prices, the owner must take into account the company commission — 30% of the rental cost.'
                }
              </p>
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <Car size={20} className={styles.sectionIcon} />
              <h3 className={styles.sectionTitle}>
                {language === 'ru' ? '6. Управление доступностью транспорта' : '6. Managing Vehicle Availability'}
              </h3>
            </div>
            <div className={styles.sectionText}>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'Если транспортное средство временно недоступно, владелец должен указать соответствующий период недоступности в личном кабинете.'
                  : 'If the vehicle is temporarily unavailable, the owner must specify the corresponding unavailability period in the personal account.'
                }
              </p>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'Если периоды недоступности не указаны — транспорт считается доступным круглогодично.'
                  : 'If unavailability periods are not specified — the vehicle is considered available year-round.'
                }
              </p>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'Запрещается выставлять периоды недоступности, если на эти даты уже имеются подтверждённые бронирования.'
                  : 'It is prohibited to set unavailability periods if there are already confirmed bookings for these dates.'
                }
              </p>
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <Car size={20} className={styles.sectionIcon} />
              <h3 className={styles.sectionTitle}>
                {language === 'ru' ? '7. Процесс аренды' : '7. Rental Process'}
              </h3>
            </div>
            <div className={styles.sectionText}>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'Клиент компании бронирует транспортное средство по установленной владельцем цене.'
                  : 'The company client books the vehicle at the price set by the owner.'
                }
              </p>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'Сотрудник компании уведомляет владельца о дате и времени начала аренды.'
                  : 'The company employee notifies the owner of the rental start date and time.'
                }
              </p>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'Владелец обязан предоставить транспорт:'
                  : 'The owner must provide the vehicle:'
                }
              </p>
              <ul className={styles.list}>
                <li>
                  {language === 'ru' 
                    ? 'В чистом и исправном состоянии;'
                    : 'In clean and working condition;'
                  }
                </li>
                <li>
                  {language === 'ru' 
                    ? 'С полным баком топлива;'
                    : 'With a full fuel tank;'
                  }
                </li>
                <li>
                  {language === 'ru' 
                    ? 'К офису компании не ранее чем за 5 часов и не позже чем за 1 час до начала аренды.'
                    : 'To the company office no earlier than 5 hours and no later than 1 hour before the start of rental.'
                  }
                </li>
              </ul>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'Владелец может заказать забор транспортного средства сотрудником компании за дополнительную плату.'
                  : 'The owner can order vehicle pickup by a company employee for an additional fee.'
                }
              </p>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'Перед началом аренды сотрудник компании:'
                  : 'Before the start of rental, the company employee:'
                }
              </p>
              <ul className={styles.list}>
                <li>
                  {language === 'ru' 
                    ? 'Подписывает договор обслуживания с владельцем;'
                    : 'Signs a service agreement with the owner;'
                  }
                </li>
                <li>
                  {language === 'ru' 
                    ? 'Производит видеоосмотр транспортного средства.'
                    : 'Conducts a video inspection of the vehicle.'
                  }
                </li>
              </ul>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'Стоимость договора обслуживания равна стоимости аренды минус 30% комиссии компании.'
                  : 'The cost of the service agreement equals the rental cost minus 30% company commission.'
                }
              </p>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'Оплата по договору осуществляется после завершения аренды.'
                  : 'Payment under the agreement is made after the completion of the rental.'
                }
              </p>
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <Car size={20} className={styles.sectionIcon} />
              <h3 className={styles.sectionTitle}>
                {language === 'ru' ? '8. Возврат транспортного средства' : '8. Vehicle Return'}
              </h3>
            </div>
            <div className={styles.sectionText}>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'После завершения аренды владелец обязан забрать транспортное средство в течение 2 часов с момента окончания аренды.'
                  : 'After the completion of the rental, the owner must pick up the vehicle within 2 hours from the end of the rental.'
                }
              </p>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'При необходимости транспорт может быть доставлен сотрудниками компании к владельцу за отдельную плату.'
                  : 'If necessary, the vehicle can be delivered by company employees to the owner for a separate fee.'
                }
              </p>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'В случае несвоевременного забора транспортного средства взимается плата за парковку:'
                  : 'In case of untimely vehicle pickup, a parking fee is charged:'
                }
              </p>
              <ul className={styles.list}>
                <li>
                  {language === 'ru' 
                    ? '100 бат в час,'
                    : '100 baht per hour,'
                  }
                </li>
                <li>
                  {language === 'ru' 
                    ? 'но не более 300 бат в сутки.'
                    : 'but not more than 300 baht per day.'
                  }
                </li>
              </ul>
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <AlertTriangle size={20} className={styles.sectionIcon} />
              <h3 className={styles.sectionTitle}>
                {language === 'ru' ? '9. Ограничения и ответственность' : '9. Restrictions and Liability'}
              </h3>
            </div>
            <div className={styles.sectionText}>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'Запрещается размещать и сдавать в аренду транспортные средства, не принадлежащие зарегистрированному пользователю.'
                  : 'It is prohibited to place and rent vehicles that do not belong to the registered user.'
                }
              </p>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'Владелец несёт полную ответственность за достоверность предоставленных данных и документов.'
                  : 'The owner bears full responsibility for the accuracy of the provided data and documents.'
                }
              </p>
              <p className={styles.paragraph}>
                {language === 'ru' 
                  ? 'Компания оставляет за собой право отказать в приёме транспортного средства без объяснения причин.'
                  : 'The company reserves the right to refuse to accept a vehicle without explanation.'
                }
              </p>
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <DollarSign size={20} className={styles.sectionIcon} />
              <h3 className={styles.sectionTitle}>
                {language === 'ru' ? '10. Комиссия компании' : '10. Company Commission'}
              </h3>
            </div>
            <p className={styles.sectionText}>
              {language === 'ru' 
                ? 'Компания удерживает 30% от стоимости аренды транспортного средства в качестве комиссии за организацию, обслуживание и сопровождение сделки аренды.'
                : 'The company withholds 30% of the vehicle rental cost as a commission for organizing, servicing and supporting the rental transaction.'
              }
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <button onClick={onClose} className={styles.acceptBtn}>
            {language === 'ru' ? 'Понятно' : 'Understood'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TermsOfServiceModal;






