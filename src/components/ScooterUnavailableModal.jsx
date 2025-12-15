import React from 'react';
import { createPortal } from 'react-dom';
import { X, AlertTriangle } from 'lucide-react';
import styles from './ScooterUnavailableModal.module.css';

const ScooterUnavailableModal = ({ isOpen, onClose, language }) => {
  if (!isOpen) return null;

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleClose = () => {
    onClose();
  };

  return createPortal(
    <div className={styles.overlay} onClick={handleOverlayClick}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div className={styles.iconContainer}>
            <AlertTriangle className={styles.icon} />
          </div>
          <button className={styles.closeButton} onClick={handleClose}>
            <X className={styles.closeIcon} />
          </button>
        </div>
        
        <div className={styles.content}>
          <h3 className={styles.title}>
            {language === 'ru' ? 'Скутер недоступен' : 'Scooter Unavailable'}
          </h3>
          
          <p className={styles.message}>
            {language === 'ru' 
              ? 'К сожалению данный скутер только что был забронирован, измените даты бронирования или выберите другой скутер.'
              : 'Unfortunately, this scooter has just been booked. Please change your booking dates or select another scooter.'
            }
          </p>
        </div>
        
        <div className={styles.footer}>
          <button className={styles.closeBtn} onClick={handleClose}>
            {language === 'ru' ? 'Закрыть' : 'Close'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ScooterUnavailableModal;
