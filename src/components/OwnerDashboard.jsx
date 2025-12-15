'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useLanguage } from '../contexts/LanguageContext';
import { api } from '../utils/api';
import OwnerProfileForm from './OwnerProfileForm';
import OwnerProfileEditModal from './OwnerProfileEditModal';
import AddVehicleModal from './AddVehicleModal';
import EditVehicleModal from './EditVehicleModal';
import UnavailableDatesModal from './UnavailableDatesModal';
import TermsOfServiceModal from './TermsOfServiceModal';
import styles from '../pages/index.module.css';
import ownerStyles from './OwnerDashboard.module.css';
import PageLoader from '../components/PageLoaderScooter';

import { 
  Car, 
  Bike, 
  DollarSign, 
  Calendar, 
  TrendingUp, 
  Settings,
  LogOut,
  Plus,
  Eye,
  Phone,
  Edit,
  FileText
} from 'lucide-react';

const OwnerDashboard = ({ user }) => {
  const { language } = useLanguage();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profileExists, setProfileExists] = useState(false);
  const [checkingProfile, setCheckingProfile] = useState(true);
  const [ownerData, setOwnerData] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddVehicleModal, setShowAddVehicleModal] = useState(false);
  const [showEditVehicleModal, setShowEditVehicleModal] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [showUnavailableDatesModal, setShowUnavailableDatesModal] = useState(false);
  const [selectedVehicleForSettings, setSelectedVehicleForSettings] = useState(null);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [vehicles, setVehicles] = useState([]);
  const [loadingVehicles, setLoadingVehicles] = useState(false);
  const [earnings, setEarnings] = useState({
    total: 0,
    thisMonth: 0,
    pending: 0
  });

  // Mock data for rentals
  const rentals = [
    // {
    //   id: 1,
    //   vehicleName: 'Toyota Camry 2020',
    //   startDate: '2025-01-15',
    //   endDate: '2025-01-20',
    //   totalCost: 15000,
    //   serviceFee: 3750
    // },
    // {
    //   id: 2,
    //   vehicleName: 'Honda PCX 2023',
    //   startDate: '2025-01-10',
    //   endDate: '2025-01-12',
    //   totalCost: 2400,
    //   serviceFee: 600
    // },
    // {
    //   id: 3,
    //   vehicleName: 'Toyota Camry 2020',
    //   startDate: '2025-01-05',
    //   endDate: '2025-01-08',
    //   totalCost: 12000,
    //   serviceFee: 3000
    // }
  ];

  // Helper function to format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  useEffect(() => {
    const checkProfile = async () => {
      if (!user?.uid) return;
      
      setCheckingProfile(true);
      try {
        const response = await api.getOwnerProfile(user.uid);
        setProfileExists(response.exists || false);
        
        if (response.exists) {
          setOwnerData(response.data);
          
          // Загружаем транспорт пользователя
          await loadUserVehicles();

          setEarnings({
            total: 0,
            thisMonth: 0,
            pending: 0
          });
        }
      } catch (error) {
        console.error('Error checking owner profile:', error);
        setProfileExists(false);
      } finally {
        setCheckingProfile(false);
        setLoading(false);
      }
    };

    checkProfile();
  }, [user]);

  const handleProfileSubmitSuccess = () => {
    setProfileExists(true);
  };

  const handleProfileUpdateSuccess = async () => {
    // Перезагружаем данные профиля
    const response = await api.getOwnerProfile(user.uid);
    if (response.exists) {
      setOwnerData(response.data);
    }
  };

  const loadUserVehicles = async () => {
    if (!user?.uid) return;
    
    setLoadingVehicles(true);
    try {
      const response = await api.getOwnerVehicles(user.uid);
      if (response.success) {
        setVehicles(response.data);
      } else {
        console.error('Error loading vehicles:', response.error);
        setVehicles([]);
      }
    } catch (error) {
      console.error('Error loading vehicles:', error);
      setVehicles([]);
    } finally {
      setLoadingVehicles(false);
    }
  };

  const handleAddVehicleSuccess = () => {
    // Перезагружаем список транспорта после добавления
    loadUserVehicles();
  };

  const handleEditVehicle = (vehicle) => {
    setSelectedVehicle(vehicle);
    setShowEditVehicleModal(true);
  };

  const handleEditVehicleSuccess = () => {
    setShowEditVehicleModal(false);
    setSelectedVehicle(null);
    loadUserVehicles(); // Перезагружаем список транспорта
  };

  const handleSettingsVehicle = (vehicle) => {
    setSelectedVehicleForSettings(vehicle);
    setShowUnavailableDatesModal(true);
  };

  const handleUnavailableDatesSuccess = () => {
    setShowUnavailableDatesModal(false);
    setSelectedVehicleForSettings(null);
    loadUserVehicles(); // Перезагружаем список транспорта
  };

  const handleLogout = async () => {
    // Устанавливаем флаг, чтобы не было редиректа на /partners
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('noRedirect', 'true');
    }
    await signOut(auth);
    if (typeof window !== 'undefined') {
      router.replace('/');
    }
  };

  const getVehicleIcon = (type) => {
    return type === 'car' ? <Car size={20} /> : <Bike size={20} />;
  };

  const getVehicleTypeText = (type) => {
    return type === 'car' 
      ? (language === 'ru' ? 'Автомобиль' : 'Car')
      : (language === 'ru' ? 'Скутер' : 'Scooter');
  };

  const getStatusText = (allowed) => {
    return allowed 
      ? (language === 'ru' ? 'Доступен' : 'Available')
      : (language === 'ru' ? 'На проверке' : 'Under Review');
  };

  const getStatusColor = (allowed) => {
    return allowed ? '#10b981' : '#f59e0b';
  };

  const getStatusBadgeClass = (allowed) => {
    return allowed ? ownerStyles.statusAvailable : ownerStyles.statusPending;
  };

  if (loading || checkingProfile) {
    return (
        <PageLoader 
        message={language === 'ru' ? 'Загрузка данных...' : 'Loading data...'} 
        size="medium"
      />
    );
  }

  // Если анкета не заполнена, показываем форму
  if (!profileExists) {
    return (
      <OwnerProfileForm 
        uid={user.uid} 
        email={user.email} 
        onSubmitSuccess={handleProfileSubmitSuccess}
      />
    );
  }

  return (
    <div className={styles.container}>
      {/* Header Section */}
      <section className={`${styles.section} ${styles.sectionWhite}`}>
        <div className={styles.sectionContent}>
          <div className={styles.sectionHeader}>
            <h1 className={styles.sectionTitle}>
              {language === 'ru' ? 'Личный кабинет владельца' : 'Owner Dashboard'}
            </h1>
            <p className={styles.sectionSubtitle}>
              {language === 'ru' 
                ? 'Управляйте своим транспортом и отслеживайте доходы'
                : 'Manage your vehicles and track your earnings'
              }
            </p>
          </div>
          
          <div className={ownerStyles.topBar}>
            <div className={ownerStyles.userInfo}>
              <div className={ownerStyles.userAvatar}>
                <Car size={24} />
              </div>
              <div className={ownerStyles.userDetails}>
                <span className={ownerStyles.userName}>{ownerData?.name}</span>
                <div className={ownerStyles.userEmailContainer}>
                  <span className={ownerStyles.userEmail}>{ownerData?.email}</span>
                  <button 
                    onClick={() => setShowTermsModal(true)} 
                    className={ownerStyles.rulesBtn}
                    title={language === 'ru' ? 'Правила аренды' : 'Rental Rules'}
                  >
                    <FileText size={16} />
                    {language === 'ru' ? 'Правила' : 'Rules'}
                  </button>
                </div>
              </div>
            </div>
            <div className={ownerStyles.headerActions}>
              <button onClick={() => setShowEditModal(true)} className={ownerStyles.editBtn}>
                <Edit size={18} />
                {language === 'ru' ? 'Редактировать' : 'Edit'}
              </button>
              <button onClick={handleLogout} className={ownerStyles.logoutBtn}>
                <LogOut size={18} />
                {language === 'ru' ? 'Выйти' : 'Log out'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Earnings Overview */}
      <section className={`${styles.section} ${styles.sectionGray}`} style={{paddingTop:"0.5rem"}}>
        <div className={styles.sectionContent}>
          <div className={ownerStyles.earningsGrid}>
            <div className={ownerStyles.earningsCard}>
              <div className={ownerStyles.earningsIcon}>
                <DollarSign size={24} />
              </div>
              <div className={ownerStyles.earningsContent}>
                <h3 className={ownerStyles.earningsTitle}>
                  {language === 'ru' ? 'Общий доход' : 'Total Earnings'}
                </h3>
                <p className={ownerStyles.earningsAmount}>
                  {earnings.total.toLocaleString()} ฿
                </p>
              </div>
            </div>

            <div className={ownerStyles.earningsCard}>
              <div className={ownerStyles.earningsIcon}>
                <Calendar size={24} />
              </div>
              <div className={ownerStyles.earningsContent}>
                <h3 className={ownerStyles.earningsTitle}>
                  {language === 'ru' ? 'Этот месяц' : 'This Month'}
                </h3>
                <p className={ownerStyles.earningsAmount}>
                  {earnings.thisMonth.toLocaleString()} ฿
                </p>
              </div>
            </div>

            <div className={ownerStyles.earningsCard}>
              <div className={ownerStyles.earningsIcon}>
                <TrendingUp size={24} />
              </div>
              <div className={ownerStyles.earningsContent}>
                <h3 className={ownerStyles.earningsTitle}>
                  {language === 'ru' ? 'Ожидает выплаты' : 'Pending'}
                </h3>
                <p className={ownerStyles.earningsAmount}>
                  {earnings.pending.toLocaleString()} ฿
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vehicles Section */}
      <section className={`${styles.section} ${styles.sectionWhite}`}>
        <div className={styles.sectionContent}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>
              {language === 'ru' ? 'Мой транспорт' : 'My Vehicles'}
            </h2>
            <p className={styles.sectionSubtitle}>
              {language === 'ru' 
                ? 'Управляйте своим транспортом'
                : 'Manage your vehicles'
              }
            </p>
          </div>

          <div className={ownerStyles.vehiclesGrid}>
            {loadingVehicles ? (
              <div className={ownerStyles.loadingContainer}>
                <PageLoader 
                  message={language === 'ru' ? 'Загрузка транспорта...' : 'Loading vehicles...'} 
                  size="small"
                />
              </div>
            ) : vehicles.length > 0 ? (
              vehicles.map((vehicle) => (
              <div key={vehicle.id} className={ownerStyles.vehicleCard}>
                <div className={ownerStyles.vehicleHeader}>
                  <div className={ownerStyles.vehicleIcon}>
                      {getVehicleIcon(vehicle.vehicleType)}
                  </div>
                  <div className={ownerStyles.vehicleInfo}>
                    <h3 className={ownerStyles.vehicleTitle}>
                      {vehicle.brand} {vehicle.model}
                    </h3>
                    <p className={ownerStyles.vehicleSubtitle}>
                        {getVehicleTypeText(vehicle.vehicleType)} • {vehicle.year}
                    </p>
                  </div>
                    <div className={`${ownerStyles.vehicleStatus} ${getStatusBadgeClass(vehicle.allowed)}`}>
                      {getStatusText(vehicle.allowed)}
                    </div>
                </div>
                
                <div className={ownerStyles.vehicleStats}>
                  <div className={ownerStyles.vehicleStat}>
                    <span className={ownerStyles.statLabel}>
                      {language === 'ru' ? 'Доход:' : 'Earnings:'}
                    </span>
                    <span className={ownerStyles.statValue}>
                        0 ฿
                    </span>
                  </div>
                </div>

                <div className={ownerStyles.vehicleActions}>
                <button 
                  className={ownerStyles.actionBtn}
                  onClick={() => handleEditVehicle(vehicle)}
                >
                  <Edit size={16} />
                  <span>{language === 'ru' ? 'Редактировать' : 'Edit'}</span>
                  </button>
                  <button 
                    className={ownerStyles.actionBtn}
                    onClick={() => handleSettingsVehicle(vehicle)}
                  >
                    <Settings size={16} />
                    <span>{language === 'ru' ? 'Настройки' : 'Settings'}</span>
                  </button>
              </div>
                </div>
              ))
            ) : (
              <div className={ownerStyles.noVehicles}>
                <Car size={48} className={ownerStyles.noVehiclesIcon} />
                <h3 className={ownerStyles.noVehiclesTitle}>
                  {language === 'ru' ? 'Нет транспорта' : 'No Vehicles'}
                </h3>
                <p className={ownerStyles.noVehiclesSubtitle}>
                  {language === 'ru' 
                    ? 'Добавьте свой первый автомобиль или скутер'
                    : 'Add your first car or scooter'
                  }
                </p>
              </div>
            )}

            <div className={ownerStyles.addVehicleCard}>
              <div className={ownerStyles.addVehicleContent}>
                <Plus size={32} className={ownerStyles.addIcon} />
                <h3 className={ownerStyles.addTitle}>
                  {language === 'ru' ? 'Добавить транспорт' : 'Add Vehicle'}
                </h3>
                <p className={ownerStyles.addSubtitle}>
                  {language === 'ru' 
                    ? 'Добавьте новый автомобиль или скутер'
                    : 'Add a new car or scooter'
                  }
                </p>
                <button 
                  className={ownerStyles.addBtn}
                  onClick={() => setShowAddVehicleModal(true)}
                >
                  {language === 'ru' ? 'Добавить' : 'Add'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Rentals Section */}
      <section className={styles.section}>
        <div className={styles.sectionContent}>
          <div className={ownerStyles.sectionHeader}>
            <h2 className={ownerStyles.contactTitle}>
              {language === 'ru' ? 'Аренды' : 'Rentals'}
            </h2>
            <p className={ownerStyles.contactSubtitle}>
              {language === 'ru' 
                ? 'История аренды вашего транспорта'
                : 'Your vehicle rental history'
              }
            </p>
          </div>

          <div className={ownerStyles.rentalsTable}>
            {rentals.length > 0 && (
              <div className={ownerStyles.tableHeader}>
                <div className={ownerStyles.tableHeaderCell} data-label={language === 'ru' ? 'Название ТС' : 'Vehicle Name'}>
                  {language === 'ru' ? 'Название ТС' : 'Vehicle Name'}
                </div>
                <div className={ownerStyles.tableHeaderCell} data-label={language === 'ru' ? 'Дата начала' : 'Start Date'}>
                  {language === 'ru' ? 'Дата начала' : 'Start Date'}
                </div>
                <div className={ownerStyles.tableHeaderCell} data-label={language === 'ru' ? 'Дата окончания' : 'End Date'}>
                  {language === 'ru' ? 'Дата окончания' : 'End Date'}
                </div>
                <div className={ownerStyles.tableHeaderCell} data-label={language === 'ru' ? 'Общая стоимость' : 'Total Cost'}>
                  {language === 'ru' ? 'Общая стоимость' : 'Total Cost'}
                </div>
                <div className={ownerStyles.tableHeaderCell} data-label={language === 'ru' ? 'Комиссия сервиса' : 'Service Fee'}>
                  {language === 'ru' ? 'Комиссия сервиса' : 'Service Fee'}
                </div>
              </div>
            )}

            <div className={ownerStyles.tableBody}>
              {rentals.length > 0 ? (
                rentals.map((rental) => (
                  <div key={rental.id} className={ownerStyles.tableRow}>
                    <div className={ownerStyles.tableCell} data-label={language === 'ru' ? 'Название ТС' : 'Vehicle Name'}>
                      <span className={ownerStyles.vehicleName}>{rental.vehicleName}</span>
                    </div>
                    <div className={ownerStyles.tableCell} data-label={language === 'ru' ? 'Дата начала' : 'Start Date'}>
                      <span className={ownerStyles.dateValue}>{formatDate(rental.startDate)}</span>
                    </div>
                    <div className={ownerStyles.tableCell} data-label={language === 'ru' ? 'Дата окончания' : 'End Date'}>
                      <span className={ownerStyles.dateValue}>{formatDate(rental.endDate)}</span>
                    </div>
                    <div className={ownerStyles.tableCell} data-label={language === 'ru' ? 'Общая стоимость' : 'Total Cost'}>
                      <span className={ownerStyles.priceValue}>{rental.totalCost.toLocaleString()} ฿</span>
                    </div>
                    <div className={ownerStyles.tableCell} data-label={language === 'ru' ? 'Комиссия сервиса' : 'Service Fee'}>
                      <span className={ownerStyles.feeValue}>{rental.serviceFee.toLocaleString()} ฿</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className={ownerStyles.noRentalsRow}>
                  <div className={ownerStyles.noRentalsContent}>
                    <Calendar size={48} className={ownerStyles.noRentalsIcon} />
                    <h3 className={ownerStyles.noRentalsTitle}>
                      {language === 'ru' ? 'Пока нет аренд' : 'No rentals yet'}
                    </h3>
                    <p className={ownerStyles.noRentalsSubtitle}>
                      {language === 'ru' 
                        ? 'Ваш транспорт еще не сдавался в аренду. Как только появятся первые аренды, они отобразятся здесь.' 
                        : 'Your vehicles haven\'t been rented yet. Once the first rentals appear, they will be displayed here.'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className={`${styles.section} ${styles.sectionGray}`}>
        <div className={styles.sectionContent}>
          <div className={ownerStyles.contactCard}>
            <h3 className={ownerStyles.contactTitle}>
              {language === 'ru' ? 'Нужна помощь?' : 'Need Help?'}
            </h3>
            <p className={ownerStyles.contactSubtitle} style={{marginBottom:"0.5rem"}}>
              {language === 'ru' 
                ? 'Свяжитесь с нами для получения поддержки'
                : 'Contact us for support'
              }
            </p>
            <div className={ownerStyles.contactMethods}>
              <div className={ownerStyles.contactMethod}>
                <Phone size={20} />
                <span>+66-91-795-7833</span>
              </div>
            </div>
            <div className={ownerStyles.contactInfo}>
              <p className={ownerStyles.contactInfoText}>
                {language === 'ru' 
                  ? 'Также доступны для связи WhatsApp и Telegram'
                  : 'Also available on WhatsApp and Telegram'
                }
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Edit Profile Modal */}
      <OwnerProfileEditModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        ownerData={ownerData}
        onSuccess={handleProfileUpdateSuccess}
      />

      {/* Add Vehicle Modal */}
      <AddVehicleModal
        isOpen={showAddVehicleModal}
        onClose={() => setShowAddVehicleModal(false)}
        onSuccess={handleAddVehicleSuccess}
        user={user}
      />

      <EditVehicleModal
        isOpen={showEditVehicleModal}
        onClose={() => setShowEditVehicleModal(false)}
        onSuccess={handleEditVehicleSuccess}
        vehicle={selectedVehicle}
        user={user}
      />

      <UnavailableDatesModal
        isOpen={showUnavailableDatesModal}
        onClose={() => setShowUnavailableDatesModal(false)}
        onSuccess={handleUnavailableDatesSuccess}
        vehicle={selectedVehicleForSettings}
        user={user}
      />

      <TermsOfServiceModal
        isOpen={showTermsModal}
        onClose={() => setShowTermsModal(false)}
      />
    </div>
  );
};

export default OwnerDashboard;
