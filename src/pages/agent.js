import { useEffect, useMemo, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { auth } from '../lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { useLanguage } from '../contexts/LanguageContext';
import { api } from '../utils/api';
import styles from '../pages/index.module.css';
import dashStyles from '../styles/AgentDashboard.module.css';
import PageLoader from '../components/PageLoaderScooter';
import AgentProfileForm from '../components/AgentProfileForm';
import QRCodeModal from '../components/QRCodeModal';
import OwnerDashboard from '../components/OwnerDashboard';
import { QrCode } from 'lucide-react';

export default function AgentDashboardPage() {
  const { language } = useLanguage();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [profileExists, setProfileExists] = useState(false);
  const [checkingProfile, setCheckingProfile] = useState(true);
  const [userRole, setUserRole] = useState(null);
  const [checkingRole, setCheckingRole] = useState(true);
  const [copied, setCopied] = useState('');
  const [bookings, setBookings] = useState([]);
  const [payoutRequests, setPayoutRequests] = useState([]);
  const [qrModal, setQrModal] = useState({ isOpen: false, url: '', title: '' });
  
  // Разделяем бронирования на неподтвержденные и подтвержденные
  const pendingBookings = bookings.filter(b => !b.confirmed);
  const confirmedBookings = bookings.filter(b => b.confirmed === true);
  
  // Вычисляем сумму доступную для выплаты
  // 1. Сумма по подтвержденным, но не выплаченным бронированиям (10%)
  const totalEarned = confirmedBookings
    .filter(b => !b.paid || b.paid === false)
    .reduce((sum, booking) => sum + (parseFloat(booking.rentalAmount) || 0) * 0.1, 0);
  
  // 2. Вычитаем сумму всех запрошенных выплат
  const totalRequested = payoutRequests
    .reduce((sum, payout) => sum + (parseFloat(payout.requestedAmount) || 0), 0);
  
  const availableForPayout = Math.max(0, totalEarned - totalRequested);
  
  // 3. Вычисляем сумму всех выплаченных средств
  const totalPaidOut = payoutRequests
    .filter(p => p.paymentAmount)
    .reduce((sum, payout) => sum + (parseFloat(payout.paymentAmount) || 0), 0);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setInitializing(false);
      if (!u && typeof window !== 'undefined') {
        const cameFromRedirect = sessionStorage.getItem('noRedirect');
        if (!cameFromRedirect) {
        router.replace('/partners');
        } else {
          sessionStorage.removeItem('noRedirect');
        }
      }
    });
    return () => unsub();
  }, [router]);

  useEffect(() => {
    const checkUserRole = async () => {
      if (!user?.uid) return;
      console.log('response', user);
      setCheckingRole(true);
      try {
        // Проверяем роль пользователя в Firestore
        const response = await fetch(`/api/user-role?uid=${user.uid}`);
        if (response.ok) {
          const userData = await response.json();
          console.log('Роль пользователя получена:', userData);
          setUserRole(userData.role || 'agent');
        } else {
          console.log('Ошибка получения роли, устанавливаем по умолчанию: agent');
          setUserRole('agent'); // По умолчанию роль агента
        }
      } catch (error) {
        console.error('Error checking user role:', error);
        setUserRole('agent'); // По умолчанию роль агента
      } finally {
        setCheckingRole(false);
      }
    };

    checkUserRole();
  }, [user]);

  useEffect(() => {
    const checkProfile = async () => {
      if (!user?.uid || userRole !== 'agent') return;
      
      setCheckingProfile(true);
      try {
        const response = await api.getAgentProfile(user.uid);
        setProfileExists(response.exists || false);
        
        // Если профиль существует, загружаем бронирования и запросы на выплату
        if (response.exists && response.data?.utmAgent) {
          const bookingsResponse = await api.getAgentBookings(response.data.utmAgent);
          if (bookingsResponse.success) {
            console.log('📊 Agent bookings:', bookingsResponse.data);
            console.log('📊 Total bookings count:', bookingsResponse.count);
            setBookings(bookingsResponse.data || []);
          }
          
          // Загружаем запросы на выплату из профиля агента
          const payoutReqs = response.data?.payoutRequests || [];
          setPayoutRequests(payoutReqs);
        }
      } catch (error) {
        console.error('Error checking profile:', error);
        setProfileExists(false);
      } finally {
        setCheckingProfile(false);
      }
    };

    checkProfile();
  }, [user, userRole]);

  const siteUrl = 'https://yellow-rental.com';
  const pageTitle = language === 'ru' ? 'Личный кабинет агента | Yellow Rental' : 'Agent Dashboard | Yellow Rental';
  const description = language === 'ru' ? 'Личный кабинет агента с реферальными ссылками и статистикой.' : 'Agent dashboard with referral links and stats.';

  const referral = useMemo(() => {
    const uid = user?.uid || 'your-uid';
    const shortId = (uid || '').slice(0, 8);
    return {
      scooters: `${siteUrl}/bike/${shortId}`,
      ps5: `${siteUrl}/ps/${shortId}`
    };
  }, [user]);

  const handleCopy = async (text, key) => {
    try {
        // Проверка на клиентскую среду
        if (typeof window === 'undefined') return;
        
        console.log('text', text);
        
        // Современный API
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
        } else {
            // Fallback
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
        }
        
        setCopied(key);
        setTimeout(() => setCopied(''), 1500);
    } catch (error) {
        console.error('Copy failed:', error);
    }
};

  const handleLogout = async () => {
    await signOut(auth);
    if (typeof window !== 'undefined') {
      router.replace('/');
    }
  };

  const handleProfileSubmitSuccess = () => {
    setProfileExists(true);
  };

  const handleShowQR = (url, service) => {
    setQrModal({ isOpen: true, url, title: service });
  };

  const handleRequestPayout = async () => {
    if (availableForPayout === 0) return;
    
    try {
      const response = await api.requestPayout(user.uid, availableForPayout);
      if (response.success) {
        alert(language === 'ru' 
          ? `Запрос на выплату ${availableForPayout.toFixed(0)} ฿ успешно создан!` 
          : `Payout request for ${availableForPayout.toFixed(0)} ฿ created successfully!`
        );
        // Перезагружаем профиль для обновления списка выплат
        const profileResponse = await api.getAgentProfile(user.uid);
        if (profileResponse.exists) {
          const payoutReqs = profileResponse.data?.payoutRequests || [];
          setPayoutRequests(payoutReqs);
        }
      }
    } catch (error) {
      alert(language === 'ru' ? 'Ошибка создания запроса на выплату' : 'Error creating payout request');
    }
  };

  if (initializing || !user || checkingRole || (userRole === 'agent' && checkingProfile)) {
    return (
      <div>
        <Head>
          <title>{pageTitle}</title>
          <meta name="robots" content="noindex, nofollow" />
        </Head>
        <PageLoader />
      </div>
    );
  }

  // Если пользователь с ролью owner, показываем кабинет владельца
  if (userRole === 'owner') {
    return <OwnerDashboard user={user} />;
  }

  return (
    <div>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={description} />
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div className={styles.container}>
        <section className={`${styles.section} ${styles.sectionWhite}`} style={{paddingBottom:'1rem'}}>
          <div className={styles.sectionContent}>
            <div className={styles.sectionHeader}>
              <h1 className={styles.sectionTitle}>
                {language === 'ru' ? 'Личный кабинет агента' : 'Agent Dashboard'}
              </h1>
              <p className={styles.sectionSubtitle}>
                {language === 'ru' ? 'Ваши реферальные ссылки и статистика' : 'Your referral links and stats'}
              </p>
            </div>
            <div className={dashStyles.topBar}>
              <div className={dashStyles.userInfo}>
                <span className={dashStyles.userEmail}>{initializing ? '...' : (user?.email || '')}</span>
              </div>
              <button onClick={handleLogout} className={dashStyles.logoutBtn}>
                {language === 'ru' ? 'Выйти' : 'Log out'}
              </button>
            </div>
          </div>
        </section>

        {/* Referral Links or Profile Form */}
        <section className={`${styles.section} ${styles.sectionGray}`} style={{paddingTop:'1rem'}}>
          <div className={styles.sectionContent}>
            {profileExists ? (
              <div className={dashStyles.card}>
                <h2 className={dashStyles.cardTitle}>{language === 'ru' ? 'Ваши реферальные ссылки' : 'Your referral links'}</h2>
                <div className={dashStyles.linksGrid}>
                  <div className={dashStyles.linkItem}>
                    <div className={dashStyles.linkLabelWrapper}>
                      <div className={dashStyles.linkLabel}>{language === 'ru' ? 'Скутеры' : 'Scooters'}</div>
                      <div className={dashStyles.linkInfo}>
                        {language === 'ru' ? '(аренда скутера от 5 дней)' : '(scooter rental from 5 days)'}
                      </div>
                    </div>
                    <div className={dashStyles.linkRow}>
                      <input readOnly value={referral.scooters} className={dashStyles.linkInput} />
                      <button 
                        className={dashStyles.qrBtn} 
                        onClick={() => handleShowQR(referral.scooters, language === 'ru' ? 'Аренда скутеров на Пхукете' : 'Scooter rental in Phuket')}
                        title={language === 'ru' ? 'Показать QR код' : 'Show QR code'}
                      >
                        <QrCode size={18} />
                      </button>
                      <button className={dashStyles.copyBtn} onClick={() => handleCopy(referral.scooters, 'scooters')}>
                        {copied === 'scooters' ? (language === 'ru' ? 'Скопировано' : 'Copied') : (language === 'ru' ? 'Копировать' : 'Copy')}
                      </button>
                    </div>
                  </div>
                  <div className={dashStyles.linkItem}>
                    <div className={dashStyles.linkLabelWrapper}>
                      <div className={dashStyles.linkLabel}>PlayStation 5</div>
                      <div className={dashStyles.linkInfo}>
                        {language === 'ru' ? '(аренда консоли от 1 дня)' : '(console rental from 1 day)'}
                      </div>
                    </div>
                    <div className={dashStyles.linkRow}>
                      <input readOnly value={referral.ps5} className={dashStyles.linkInput} />
                      <button 
                        className={dashStyles.qrBtn} 
                        onClick={() => handleShowQR(referral.ps5, language === 'ru' ? 'Аренда PlayStation 5 на Пхукете' : 'PlayStation 5 rental in Phuket')}
                        title={language === 'ru' ? 'Показать QR код' : 'Show QR code'}
                      >
                        <QrCode size={18} />
                      </button>
                      <button className={dashStyles.copyBtn} onClick={() => handleCopy(referral.ps5, 'ps5')}>
                        {copied === 'ps5' ? (language === 'ru' ? 'Скопировано' : 'Copied') : (language === 'ru' ? 'Копировать' : 'Copy')}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <AgentProfileForm 
                uid={user.uid} 
                email={user.email} 
                onSubmitSuccess={handleProfileSubmitSuccess}
              />
            )}
          </div>
        </section>

        {/* Bookings by your link */}
        <section className={`${styles.section} ${styles.sectionWhite}`}>
          <div className={styles.sectionContent}>
            <div className={dashStyles.card}>
              <div className={dashStyles.cardHeaderRow}>
                <h2 className={dashStyles.cardTitle}>{language === 'ru' ? 'Бронирования по вашей ссылке' : 'Bookings via your link'}</h2>
                <div className={dashStyles.totalBox}>
                  <span className={dashStyles.totalLabel}>{language === 'ru' ? 'Итого' : 'Total'}:</span>
                  <span className={dashStyles.totalValue}>
                    {pendingBookings.reduce((sum, booking) => sum + (parseFloat(booking.rentalAmount) || 0) * 0.1, 0).toFixed(0)} ฿
                  </span>
                </div>
              </div>
              <div className={dashStyles.tableWrapper}>
                <table className={dashStyles.table}>
                  <thead>
                    <tr>
                      <th>{language === 'ru' ? 'Дата создания' : 'Created at'}</th>
                      <th>{language === 'ru' ? 'Начало аренды' : 'Start date'}</th>
                      <th>{language === 'ru' ? 'Окончание аренды' : 'End date'}</th>
                      <th>{language === 'ru' ? 'Стоимость аренды' : 'Rental amount'}</th>
                      <th>{language === 'ru' ? 'Вознаграждение агенту' : 'Agent payout'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingBookings.length > 0 ? (
                      pendingBookings.map((booking) => (
                        <tr key={booking.id}>
                          <td>{new Date(booking.createdAt).toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US')}</td>
                          <td>{new Date(booking.startDate).toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US')}</td>
                          <td>{new Date(booking.endDate).toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US')}</td>
                          <td>{parseFloat(booking.rentalAmount || 0).toFixed(0)} ฿</td>
                          <td>{(parseFloat(booking.rentalAmount || 0) * 0.1).toFixed(0)} ฿</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>
                          {language === 'ru' ? 'Бронирований пока нет' : 'No bookings yet'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Confirmed rentals */}
        <section className={`${styles.section} ${styles.sectionGray}`}>
          <div className={styles.sectionContent}>
            <div className={dashStyles.card}>
              <div className={dashStyles.cardHeaderRow}>
                <h2 className={dashStyles.cardTitle}>{language === 'ru' ? 'Подтвержденные аренды по вашей ссылке' : 'Confirmed rentals via your link'}</h2>
                <div className={dashStyles.totalBox}>
                  <span className={dashStyles.totalLabel}>{language === 'ru' ? 'Итого' : 'Total'}:</span>
                  <span className={dashStyles.totalValue}>
                    {confirmedBookings.reduce((sum, booking) => sum + (parseFloat(booking.rentalAmount) || 0) * 0.1, 0).toFixed(0)} ฿
                  </span>
                </div>
              </div>
              <div className={dashStyles.tableWrapper}>
                <table className={dashStyles.table}>
                  <thead>
                    <tr>
                      <th>{language === 'ru' ? 'Дата создания' : 'Created at'}</th>
                      <th>{language === 'ru' ? 'Начало аренды' : 'Start date'}</th>
                      <th>{language === 'ru' ? 'Окончание аренды' : 'End date'}</th>
                      <th>{language === 'ru' ? 'Стоимость аренды' : 'Rental amount'}</th>
                      <th>{language === 'ru' ? 'Вознаграждение агенту' : 'Agent payout'}</th>
                      {/* <th>{language === 'ru' ? 'Выплачено' : 'Paid out'}</th> */}
                    </tr>
                  </thead>
                  <tbody>
                    {confirmedBookings.length > 0 ? (
                      confirmedBookings.map((booking) => (
                        <tr key={booking.id}>
                          <td>{new Date(booking.createdAt).toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US')}</td>
                          <td>{new Date(booking.startDate).toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US')}</td>
                          <td>{new Date(booking.endDate).toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US')}</td>
                          <td>{parseFloat(booking.rentalAmount || 0).toFixed(0)} ฿</td>
                          <td>{(parseFloat(booking.rentalAmount || 0) * 0.1).toFixed(0)} ฿</td>
                          {/* <td style={{ textAlign: 'center' }}>
                            {booking.paid === true ? (
                              <span style={{ color: '#16a34a', fontSize: '1.25rem' }}>✓</span>
                            ) : (
                              <span style={{ color: 'var(--color-text-muted)' }}>
                                {language === 'ru' ? 'нет' : 'no'}
                              </span>
                            )}
                          </td> */}
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>
                          {language === 'ru' ? 'Подтвержденных аренд пока нет' : 'No confirmed rentals yet'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Payouts */}
        <section className={`${styles.section} ${styles.sectionWhite}`}>
          <div className={styles.sectionContent}>
            <div className={dashStyles.card}>
              <div className={dashStyles.cardHeaderRow}>
                <h2 className={dashStyles.cardTitle}>{language === 'ru' ? 'Выплаты' : 'Payouts'}</h2>
                <div className={dashStyles.actionsRow}>
                  <button 
                    className={dashStyles.requestPayoutBtn} 
                    disabled={availableForPayout === 0}
                    onClick={handleRequestPayout}
                    style={{ opacity: availableForPayout === 0 ? 0.5 : 1, cursor: availableForPayout === 0 ? 'not-allowed' : 'pointer' }}
                  >
                    {language === 'ru' ? 'Запросить выплату' : 'Request payout'}
                  </button>
                </div>
              </div>
              <div style={{ marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ padding: '0.75rem 1rem', background: 'var(--color-bg-secondary)', borderRadius: '0.75rem', border: '1px solid var(--color-border-primary)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--color-text-secondary)', fontWeight: 600 }}>
                      {language === 'ru' ? 'Доступно для выплаты:' : 'Available for payout:'}
                    </span>
                    <span style={{ color: 'var(--color-text-primary)', fontWeight: 700, fontSize: '1.125rem' }}>
                      {availableForPayout.toFixed(0)} ฿
                    </span>
                  </div>
                </div>
                <div style={{ padding: '0.75rem 1rem', background: 'var(--color-bg-secondary)', borderRadius: '0.75rem', border: '1px solid var(--color-border-primary)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--color-text-secondary)', fontWeight: 600 }}>
                      {language === 'ru' ? 'Всего выплачено:' : 'Total paid out:'}
                    </span>
                    <span style={{ color: '#16a34a', fontWeight: 700, fontSize: '1.125rem' }}>
                      {totalPaidOut.toFixed(0)} ฿
                    </span>
                  </div>
                </div>
              </div>
              <div className={dashStyles.tableWrapper}>
                <table className={dashStyles.table}>
                  <thead>
                    <tr>
                      <th>{language === 'ru' ? 'Дата запроса выплаты' : 'Payout request date'}</th>
                      <th>{language === 'ru' ? 'Сумма запроса на выплату' : 'Requested amount'}</th>
                      <th>{language === 'ru' ? 'Дата выплаты' : 'Payout date'}</th>
                      <th>{language === 'ru' ? 'Сумма выплаты' : 'Payout amount'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payoutRequests.length > 0 ? (
                      [...payoutRequests]
                        .sort((a, b) => new Date(b.requestDate) - new Date(a.requestDate))
                        .map((payout, index) => (
                          <tr key={index}>
                            <td>{new Date(payout.requestDate).toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US')}</td>
                            <td>{parseFloat(payout.requestedAmount || 0).toFixed(0)} ฿</td>
                            <td>
                              {payout.paymentDate 
                                ? new Date(payout.paymentDate).toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US')
                                : '—'}
                            </td>
                            <td>
                              {payout.paymentAmount 
                                ? `${parseFloat(payout.paymentAmount || 0).toFixed(0)} ฿`
                                : '—'}
                            </td>
                          </tr>
                        ))
                    ) : (
                      <tr>
                        <td colSpan="4" style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>
                          {language === 'ru' ? 'Запросов на выплату пока нет' : 'No payout requests yet'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      </div>
      
      <QRCodeModal
        isOpen={qrModal.isOpen}
        onClose={() => setQrModal({ isOpen: false, url: '', title: '' })}
        url={qrModal.url}
        title={qrModal.title}
      />
    </div>
  );
}


