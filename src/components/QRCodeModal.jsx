'use client';

import { useEffect, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Download } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import styles from './QRCodeModal.module.css';

const QRCodeModal = ({ isOpen, onClose, url, title }) => {
  const { language } = useLanguage();
  const qrRef = useRef(null);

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

  const handleDownload = async () => {
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { alpha: false });
      
      // Увеличиваем разрешение для лучшего качества
      const scale = 2;
      const width = 450 * scale;
      const height = 800 * scale;
      canvas.width = width;
      canvas.height = height;
      
      // Улучшаем качество рендеринга
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      
      // Белый фон
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      
      // Загружаем и рисуем логотип
      const logo = new Image();
      logo.crossOrigin = 'anonymous';
      logo.src = '/logo_yr.png';
      
      logo.onload = () => {
        // Определяем отступы и размеры блоков
        const padding = 40 * scale; // Единый отступ для симметрии
        const headerHeight = 240 * scale;
        const qrBlockHeight = 440 * scale;
        const ctaBlockHeight = 120 * scale;
        
        // Верхний блок с градиентом
        const headerGradient = ctx.createLinearGradient(0, 0, 0, headerHeight);
        headerGradient.addColorStop(0, '#f0fdfa');
        headerGradient.addColorStop(1, '#ffffff');
        ctx.fillStyle = headerGradient;
        ctx.fillRect(0, 0, width, headerHeight);
        
        // Логотип - центрируем с равными отступами сверху и снизу
        const logoSize = 80 * scale;
        const logoTopMargin = 40 * scale;
        const logoY = logoTopMargin;
        ctx.drawImage(logo, (width - logoSize) / 2, logoY, logoSize, logoSize);
        
        // Заголовок (с переносом на несколько строк)
        ctx.fillStyle = '#1f2937';
        ctx.font = `bold ${24 * scale}px Poppins, sans-serif`;
        ctx.textAlign = 'center';
        
        // Принудительно разбиваем на 2 строки
        let lines = [];
        if (title.includes('скутер') || title.includes('Scooter')) {
          // Для скутеров: "Аренда скутеров" | "на Пхукете"
          lines = language === 'ru' 
            ? ['Аренда скутеров', 'на Пхукете']
            : ['Scooter rental', 'in Phuket'];
        } else {
          // Для PlayStation: "Аренда PlayStation 5" | "на Пхукете"
          lines = language === 'ru'
            ? ['Аренда PlayStation 5', 'на Пхукете']
            : ['PlayStation 5 rental', 'in Phuket'];
        }
        
        // Рисуем строки заголовка с равными отступами
        const lineHeight = 30 * scale;
        const titleTopMargin = 20 * scale; // Отступ от логотипа до заголовка
        const titleStartY = logoY + logoSize + titleTopMargin;
        
        lines.forEach((line, index) => {
          ctx.fillText(line, width / 2, titleStartY + index * lineHeight);
        });
        
        // Подзаголовок
        ctx.fillStyle = '#14b8a6';
        ctx.font = `600 ${18 * scale}px Poppins, sans-serif`;
        const subtitleTopMargin = 10 * scale; // Отступ от заголовка до подзаголовка
        const subtitleY = titleStartY + lines.length * lineHeight + subtitleTopMargin;
        ctx.fillText('Yellow Rental', width / 2, subtitleY);
        
        // Получаем SVG QR кода
        const svgElement = qrRef.current?.querySelector('svg');
        if (svgElement) {
          const svgData = new XMLSerializer().serializeToString(svgElement);
          const qrImg = new Image();
          const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
          const svgUrl = URL.createObjectURL(svgBlob);
          
          qrImg.onload = () => {
            // Вычисляем позиции блоков с равными отступами
            const qrBlockY = headerHeight;
            const ctaStartY = qrBlockY + qrBlockHeight;
            
            // Фон для QR блока
            ctx.fillStyle = '#f9fafb';
            ctx.fillRect(0, qrBlockY, width, qrBlockHeight);
            
            // QR код - центрируем с равными отступами
            const qrSize = 300 * scale;
            const qrX = (width - qrSize) / 2;
            const qrY = qrBlockY + (qrBlockHeight - qrSize) / 2;
            const qrPadding = 20 * scale;
            
            // Выразительная тень для QR блока
            ctx.shadowColor = 'rgba(0, 0, 0, 0.15)';
            ctx.shadowBlur = 40 * scale;
            ctx.shadowOffsetY = 15 * scale;
            ctx.shadowOffsetX = 0;
            
            // Белая рамка с закругленными углами (без обводки)
            ctx.fillStyle = '#ffffff';
            const radius = 20 * scale;
            const frameX = qrX - qrPadding;
            const frameY = qrY - qrPadding;
            const frameWidth = qrSize + qrPadding * 2;
            const frameHeight = qrSize + qrPadding * 2;
            
            ctx.beginPath();
            ctx.moveTo(frameX + radius, frameY);
            ctx.lineTo(frameX + frameWidth - radius, frameY);
            ctx.quadraticCurveTo(frameX + frameWidth, frameY, frameX + frameWidth, frameY + radius);
            ctx.lineTo(frameX + frameWidth, frameY + frameHeight - radius);
            ctx.quadraticCurveTo(frameX + frameWidth, frameY + frameHeight, frameX + frameWidth - radius, frameY + frameHeight);
            ctx.lineTo(frameX + radius, frameY + frameHeight);
            ctx.quadraticCurveTo(frameX, frameY + frameHeight, frameX, frameY + frameHeight - radius);
            ctx.lineTo(frameX, frameY + radius);
            ctx.quadraticCurveTo(frameX, frameY, frameX + radius, frameY);
            ctx.closePath();
            ctx.fill();
            
            // Убираем тень для QR кода
            ctx.shadowColor = 'transparent';
            ctx.shadowBlur = 0;
            ctx.shadowOffsetY = 0;
            
            // QR код
            ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
            
            // Нижний блок с призывом
            // Фон для CTA блока с градиентом
            const ctaGradient = ctx.createLinearGradient(0, ctaStartY, 0, ctaStartY + ctaBlockHeight);
            ctaGradient.addColorStop(0, '#ffffff');
            ctaGradient.addColorStop(1, '#f0fdfa');
            ctx.fillStyle = ctaGradient;
            ctx.fillRect(0, ctaStartY, width, ctaBlockHeight);
            
            // Декоративная линия над CTA
            ctx.strokeStyle = '#14b8a6';
            ctx.lineWidth = 4 * scale;
            ctx.lineCap = 'round';
            const lineLength = 200 * scale;
            ctx.beginPath();
            ctx.moveTo((width - lineLength) / 2, ctaStartY + 25 * scale);
            ctx.lineTo((width + lineLength) / 2, ctaStartY + 25 * scale);
            ctx.stroke();
            
            // Призыв к действию
            const ctaText = title.includes('скутер') || title.includes('Scooter')
              ? (language === 'ru' ? 'Забронируй скутер' : 'Book a scooter')
              : (language === 'ru' ? 'Забронируй приставку' : 'Book a console');
            
            const ctaSubtext = language === 'ru' ? 'за 2 минуты' : 'in 2 minutes';
            
            // Центрируем текст в CTA блоке
            const ctaTextY = ctaStartY + (ctaBlockHeight / 2) - 10 * scale;
            const ctaSubtextY = ctaStartY + (ctaBlockHeight / 2) + 20 * scale;
            
            ctx.fillStyle = '#1f2937';
            ctx.font = `bold ${26 * scale}px Poppins, sans-serif`;
            ctx.fillText(ctaText, width / 2, ctaTextY);
            
            ctx.fillStyle = '#14b8a6';
            ctx.font = `600 ${20 * scale}px Poppins, sans-serif`;
            ctx.fillText(ctaSubtext, width / 2, ctaSubtextY);
            
            // Скачиваем изображение
            canvas.toBlob((blob) => {
              const downloadUrl = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.download = 'yellow-rental-qr.png';
              link.href = downloadUrl;
              link.click();
              URL.revokeObjectURL(downloadUrl);
              
              // Закрываем модальное окно после сохранения
              setTimeout(() => onClose(), 300);
            });
            
            URL.revokeObjectURL(svgUrl);
          };
          
          qrImg.src = svgUrl;
        }
      };
      
      logo.onerror = () => {
        console.error('Failed to load logo');
      };
    } catch (error) {
      console.error('Error downloading QR code:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.backdrop}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <img src="/logo_yr.png" alt="Yellow Rental" className={styles.logo} />
            <div>
              <h3 className={styles.title}>{title}</h3>
              <p className={styles.subtitle}>Yellow Rental</p>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
            <X size={24} />
          </button>
        </div>

        <div className={styles.qrContainer} ref={qrRef}>
          <div className={styles.qrWrapper}>
            <QRCodeSVG
              value={url}
              size={280}
              level="H"
              includeMargin={true}
              bgColor="#ffffff"
              fgColor="#1f2937"
            />
          </div>
        </div>

        <div className={styles.footer}>
          <button onClick={handleDownload} className={styles.saveButton}>
            <Download size={20} />
            {language === 'ru' ? 'Сохранить' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default QRCodeModal;

