import { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Filter, SortAsc, SortDesc, X, ChevronDown } from 'lucide-react';
import styles from './ScooterFilters.module.css';

const ScooterFilters = ({ 
  scooters, 
  onFiltersChange, 
  onSortChange,
  currentFilters = {},
  currentSort = {}
}) => {
  const { language } = useLanguage();

  // Функция для перевода и форматирования цветов
  const getColorDisplay = (color) => {
    if (!color) return 'N/A';
    const colorMap = {
      'red': { ru: 'Красный', en: 'Red' },
      'blue': { ru: 'Синий', en: 'Blue' },
      'green': { ru: 'Зеленый', en: 'Green' },
      'black': { ru: 'Черный', en: 'Black' },
      'white': { ru: 'Белый', en: 'White' },
      'yellow': { ru: 'Желтый', en: 'Yellow' },
      'orange': { ru: 'Оранжевый', en: 'Orange' },
      'purple': { ru: 'Фиолетовый', en: 'Purple' },
      'pink': { ru: 'Розовый', en: 'Pink' },
      'gray': { ru: 'Серый', en: 'Gray' },
      'grey': { ru: 'Серый', en: 'Gray' },
      'brown': { ru: 'Коричневый', en: 'Brown' },
      'silver': { ru: 'Серебристый', en: 'Silver' },
      'gold': { ru: 'Золотой', en: 'Gold' }
    };
    const normalizedColor = color.toLowerCase();
    const translation = colorMap[normalizedColor];
    if (translation) {
      return translation[language] || translation.ru;
    }
    return color.charAt(0).toUpperCase() + color.slice(1).toLowerCase();
  };
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [filters, setFilters] = useState({
    class: '',
    brand: '',
    model: '',
    volume: '',
    color: '',
    ...currentFilters
  });
  const [sort, setSort] = useState({
    field: '',
    direction: 'asc',
    ...currentSort
  });
  
  // Состояние для управления открытием dropdown'ов
  const [openDropdowns, setOpenDropdowns] = useState({
    class: false,
    brand: false,
    model: false,
    volume: false,
    color: false
  });
  
  // Refs для каждого dropdown
  const dropdownRefs = {
    class: useRef(null),
    brand: useRef(null),
    model: useRef(null),
    volume: useRef(null),
    color: useRef(null)
  };

  // Обработчик клика вне области dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      Object.keys(dropdownRefs).forEach(key => {
        if (dropdownRefs[key].current && !dropdownRefs[key].current.contains(event.target)) {
          setOpenDropdowns(prev => ({ ...prev, [key]: false }));
        }
      });
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Обработчики для управления dropdown'ами
  const toggleDropdown = (dropdownName) => {
    setOpenDropdowns(prev => ({
      ...prev,
      [dropdownName]: !prev[dropdownName]
    }));
  };

  const handleFilterSelect = (filterName, value) => {
    handleFilterChange(filterName, value);
    setOpenDropdowns(prev => ({ ...prev, [filterName]: false }));
  };

  // Функция для рендеринга кастомного dropdown
  const renderFilterDropdown = (filterName, options, placeholder) => {
    const selectedValue = filters[filterName];
    const isOpen = openDropdowns[filterName];
    const selectedOption = options.find(option => option.value === selectedValue);
    
    return (
      <div className={styles.filterDropdown} ref={dropdownRefs[filterName]}>
        <button
          type="button"
          onClick={() => toggleDropdown(filterName)}
          className={styles.filterDropdownButton}
        >
          <span className={selectedValue ? styles.filterDropdownText : styles.filterDropdownPlaceholder}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <ChevronDown className={`${styles.filterDropdownIcon} ${isOpen ? styles.filterDropdownIconOpen : ''}`} />
        </button>

        {isOpen && (
          <div className={styles.filterDropdownMenu}>
            <button
              onClick={() => handleFilterSelect(filterName, '')}
              className={`${styles.filterDropdownOption} ${!selectedValue ? styles.filterDropdownOptionSelected : ''}`}
            >
              {placeholder}
            </button>
            {options.map((option) => (
              <button
                key={option.value}
                onClick={() => handleFilterSelect(filterName, option.value)}
                className={`${styles.filterDropdownOption} ${selectedValue === option.value ? styles.filterDropdownOptionSelected : ''}`}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  // Получаем уникальные значения для фильтров из доступных скутеров
  const getUniqueValues = (field) => {
    const values = new Set();
    scooters.forEach(scooter => {
      const bikeData = scooter.addBike || {};
      let value = bikeData[field];
      
      // Для класса используем addBike.class, нормализуем значения к: компактный, средний, макси
      if (field === 'class') {
        const rawClass = bikeData.class ?? bikeData['class'];
        if (!rawClass) return; // пропускаем, если значение отсутствует

        const c = rawClass.toString().trim().toLowerCase();
        if (!c) return;

        // Нормализация возможных вариантов к фиксированному набору
        if (c.includes('компакт') || c.includes('compact')) {
          value = 'компактный';
        } else if (c.includes('сред') || c.includes('medium') || c.includes('mid')) {
          value = 'средний';
        } else if (c.includes('макс') || c.includes('max') || c.includes('large') || c.includes('big')) {
          value = 'макси';
        } else {
          // неизвестное значение — сохраняем как есть, но в нижнем регистре
          value = c;
        }
      }
      
      if (value && value.toString().trim()) {
        values.add(value.toString().trim());
      }
    });
    return Array.from(values).sort();
  };

  const uniqueBrands = getUniqueValues('brand');
  const uniqueModels = getUniqueValues('model');
  const uniqueVolumes = getUniqueValues('volume');
  const uniqueColors = getUniqueValues('color');
  const uniqueClasses = getUniqueValues('class');

  // Синхронизируем внутренние фильтры с внешними
  useEffect(() => {
    setFilters(prev => ({
      ...prev,
      ...currentFilters
    }));
  }, [currentFilters]);

  // Применяем фильтры при изменении
  useEffect(() => {
    console.log("ПРОВЕРЯЕМ НА ЗАКЦИКЛИВАНИЕ!!!!!!")
    // Проверяем, что фильтры действительно изменились
    const filtersChanged = JSON.stringify(filters) !== JSON.stringify(currentFilters);
    if (filtersChanged) {
      onFiltersChange(filters);
    }
  }, [filters, currentFilters]); // Добавляем currentFilters для сравнения

  // Применяем сортировку при изменении
  useEffect(() => {
    // Проверяем, что сортировка действительно изменилась
    const sortChanged = JSON.stringify(sort) !== JSON.stringify(currentSort);
    if (sortChanged) {
      onSortChange(sort);
    }
  }, [sort, currentSort]); // Добавляем currentSort для сравнения

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSortChange = (field) => {
    setSort(prev => {
      let newSort;
      if (prev.field === field) {
        // Переключаем направление сортировки
        newSort = {
          field,
          direction: prev.direction === 'asc' ? 'desc' : 'asc'
        };
      } else {
        // Новая сортировка по умолчанию по убыванию для первого клика
        newSort = {
          field,
          direction: 'desc'
        };
      }
      
      return newSort;
    });
  };

  const clearAllFilters = () => {
    setFilters({
      class: '',
      brand: '',
      model: '',
      volume: '',
      color: ''
    });
  };

  const hasActiveFilters = Object.values(filters).some(value => value !== '');
  const hasActiveSort = sort.field !== '';

  const getSortIcon = (field) => {
    if (sort.field !== field) {
      return <SortAsc className={styles.sortIcon} />;
    }
    return sort.direction === 'asc' 
      ? <SortAsc className={styles.sortIcon} />
      : <SortDesc className={styles.sortIcon} />;
  };


  return (
    <div className={styles.filtersContainer}>
      {/* Кнопка открытия фильтров */}
      <div className={styles.filtersHeader}>
        <button 
          className={`${styles.filtersToggle} ${isFiltersOpen ? styles.filtersToggleActive : ''}`}
          onClick={() => setIsFiltersOpen(!isFiltersOpen)}
        >
          <Filter className={styles.filterIcon} />
          {language === 'ru' ? 'Фильтры' : 'Filters'}
          {hasActiveFilters && <span className={styles.activeIndicator}></span>}
        </button>

        {/* Сортировка */}
        <div className={styles.sortContainer}>
          <span className={styles.sortLabel}>
            {language === 'ru' ? 'Сортировка:' : 'Sort by:'}
          </span>
          
          <button 
            className={`${styles.sortButton} ${sort.field === 'price' ? styles.sortButtonActive : ''}`}
            onClick={() => handleSortChange('price')}
          >
            {language === 'ru' ? 'Цена' : 'Price'}
            {getSortIcon('price')}
          </button>
          
          <button 
            className={`${styles.sortButton} ${sort.field === 'volume' ? styles.sortButtonActive : ''}`}
            onClick={() => handleSortChange('volume')}
          >
            {language === 'ru' ? 'Объем' : 'Volume'}
            {getSortIcon('volume')}
          </button>
        </div>
      </div>

      {/* Панель фильтров */}
      {isFiltersOpen && (
        <div className={styles.filtersPanel}>
          <div className={styles.filtersContent}>
            {/* Класс */}
            <div className={styles.filterGroup}>
              <label className={styles.filterLabel}>
                {language === 'ru' ? 'Класс' : 'Class'}:
              </label>
              {renderFilterDropdown(
                'class',
                uniqueClasses.map(cls => ({ 
                  value: cls, 
                  label: language === 'ru' 
                    ? cls 
                    : (cls === 'компактный' ? 'Compact' : cls === 'средний' ? 'Medium' : cls === 'макси' ? 'Maxi' : cls)
                })),
                language === 'ru' ? 'Все классы' : 'All classes'
              )}
            </div>

            {/* Бренд */}
            <div className={styles.filterGroup}>
              <label className={styles.filterLabel}>
                {language === 'ru' ? 'Бренд' : 'Brand'}:
              </label>
              {renderFilterDropdown(
                'brand',
                uniqueBrands.map(brand => ({ value: brand, label: brand })),
                language === 'ru' ? 'Все бренды' : 'All brands'
              )}
            </div>

            {/* Модель */}
            <div className={styles.filterGroup}>
              <label className={styles.filterLabel}>
                {language === 'ru' ? 'Модель' : 'Model'}:
              </label>
              {renderFilterDropdown(
                'model',
                uniqueModels.map(model => ({ value: model, label: model })),
                language === 'ru' ? 'Все модели' : 'All models'
              )}
            </div>

            {/* Объем двигателя */}
            <div className={styles.filterGroup}>
              <label className={styles.filterLabel}>
                {language === 'ru' ? 'Объем двигателя' : 'Engine Volume'}:
              </label>
              {renderFilterDropdown(
                'volume',
                uniqueVolumes.map(volume => ({ value: volume, label: `${volume}cc` })),
                language === 'ru' ? 'Все объемы' : 'All volumes'
              )}
            </div>

            {/* Цвет */}
            <div className={styles.filterGroup}>
              <label className={styles.filterLabel}>
                {language === 'ru' ? 'Цвет' : 'Color'}:
              </label>
              {renderFilterDropdown(
                'color',
                uniqueColors.map(color => ({ value: color, label: getColorDisplay(color) })),
                language === 'ru' ? 'Все цвета' : 'All colors'
              )}
            </div>
          </div>

          {/* Кнопки управления */}
          <div className={styles.filtersActions}>
            <button 
              className={styles.clearFiltersButton}
              onClick={clearAllFilters}
              disabled={!hasActiveFilters}
            >
              <X className={styles.clearIcon} />
              {language === 'ru' ? 'Очистить фильтры' : 'Clear filters'}
            </button>
          </div>
        </div>
      )}

      {/* Активные фильтры */}
      {hasActiveFilters && (
        <div className={styles.activeFilters}>
          {Object.entries(filters).map(([key, value]) => {
            if (!value) return null;
            
            let displayValue = value;
            if (key === 'volume') {
              displayValue = `${value}cc`;
            } else if (key === 'color') {
              displayValue = getColorDisplay(value);
            }
            
            return (
              <span key={key} className={styles.activeFilter}>
                <span className={styles.activeFilterLabel}>
                  {key === 'class' ? (language === 'ru' ? 'Класс' : 'Class') :
                   key === 'brand' ? (language === 'ru' ? 'Бренд' : 'Brand') :
                   key === 'model' ? (language === 'ru' ? 'Модель' : 'Model') :
                   key === 'volume' ? (language === 'ru' ? 'Объем' : 'Volume') :
                   key === 'color' ? (language === 'ru' ? 'Цвет' : 'Color') : key}:
                </span>
                <span className={styles.activeFilterValue}>{displayValue}</span>
                <button 
                  className={styles.removeFilterButton}
                  onClick={() => handleFilterChange(key, '')}
                >
                  <X className={styles.removeIcon} />
                </button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ScooterFilters;


