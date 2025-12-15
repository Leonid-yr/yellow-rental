import { useEffect } from 'react';

/**
 * Хук для блокировки скроллинга на мобильных и десктопных устройствах
 * @param {boolean} isLocked - состояние блокировки
 */
export const useScrollLock = (isLocked) => {
  useEffect(() => {
    if (isLocked) {
      // Сохраняем текущую позицию скролла
      const scrollY = window.scrollY;
      
      // Блокируем скроллинг
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
      document.body.style.overflow = 'hidden';
      
      // Дополнительно для мобильных устройств
      document.documentElement.style.overflow = 'hidden';
      
      return () => {
        // Восстанавливаем скроллинг
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.width = '';
        document.body.style.overflow = '';
        document.documentElement.style.overflow = '';
        
        // Восстанавливаем позицию скролла
        window.scrollTo(0, scrollY);
      };
    }
  }, [isLocked]);
};


