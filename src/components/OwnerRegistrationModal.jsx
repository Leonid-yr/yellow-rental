'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useLanguage } from '../contexts/LanguageContext';
import { api } from '../utils/api';
import { Car, Bike, Shield, X, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import styles from './OwnerRegistrationModal.module.css';

const OwnerRegistrationModal = ({ isOpen, onClose }) => {
  const router = useRouter();
  const { language } = useLanguage();
  const [mode, setMode] = useState('signup'); // 'signup' | 'signin' | 'reset'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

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

  const resetState = () => {
    setError('');
    setSuccess('');
    setLoading(false);
    setShowPassword(false);
  };

  const getErrorMessage = (errorCode) => {
    const messages = {
      'auth/invalid-email': language === 'ru' ? 'Неверный формат email' : 'Invalid email format',
      'auth/user-disabled': language === 'ru' ? 'Пользователь заблокирован' : 'User disabled',
      'auth/user-not-found': language === 'ru' ? 'Пользователь не найден' : 'User not found',
      'auth/wrong-password': language === 'ru' ? 'Неверный пароль' : 'Wrong password',
      'auth/email-already-in-use': language === 'ru' ? 'Email уже используется' : 'Email already in use',
      'auth/weak-password': language === 'ru' ? 'Пароль слишком слабый (минимум 6 символов)' : 'Password too weak (min 6 characters)',
      'auth/too-many-requests': language === 'ru' ? 'Слишком много попыток. Попробуйте позже' : 'Too many attempts. Try later',
      'auth/network-request-failed': language === 'ru' ? 'Ошибка сети. Проверьте подключение' : 'Network error. Check connection',
      'auth/invalid-credential': language === 'ru' ? 'Неверный email или пароль' : 'Invalid email or password',
    };
    return messages[errorCode] || (language === 'ru' ? 'Ошибка аутентификации' : 'Authentication error');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      if (mode === 'reset') {
        await sendPasswordResetEmail(auth, email);
        setSuccess(
          language === 'ru' 
            ? 'Письмо для восстановления пароля отправлено на ' + email 
            : 'Password reset email sent to ' + email
        );
        setEmail('');
      } else {
        let userCredential;
        if (mode === 'signup') {
          userCredential = await createUserWithEmailAndPassword(auth, email, password);
          
          // Записываем роль owner в Firebase
          try {
            await api.saveUserRole(userCredential.user.uid, 'owner');
            console.log('Роль owner успешно записана для пользователя:', userCredential.user.uid);
          } catch (roleError) {
            console.error('Ошибка записи роли:', roleError);
            // Не прерываем регистрацию из-за ошибки записи роли
          }
        } else {
          userCredential = await signInWithEmailAndPassword(auth, email, password);
        }
        onClose();
        router.push('/agent');
        setEmail('');
        setPassword('');
      }
    } catch (err) {
      const errorCode = err?.code || '';
      setError(getErrorMessage(errorCode));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.backdrop}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerContent}>
            <h3 className={styles.title}>
              {mode === 'signup' 
                ? (language === 'ru' ? 'Регистрация владельца' : 'Owner Registration')
                : mode === 'reset' 
                ? (language === 'ru' ? 'Восстановление пароля' : 'Password Reset')
                : (language === 'ru' ? 'Вход владельца' : 'Owner Login')}
            </h3>
            <button className={styles.closeBtn} onClick={() => { resetState(); onClose(); }} aria-label="Close">
              <X size={20} />
            </button>
          </div>
          <div className={styles.headerSubtitle}>
            {language === 'ru' 
              ? 'Начните зарабатывать на своем транспорте' 
              : 'Start earning from your vehicle'}
          </div>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.inputGroup}>
            <label className={styles.label}>
              <div className={styles.labelContent}>
                <Mail size={16} className={styles.labelIcon} />
                <span>Email</span>
              </div>
              <input
                type="email"
                className={styles.input}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={language === 'ru' ? 'your@email.com' : 'your@email.com'}
                required
              />
            </label>
          </div>

          {mode !== 'reset' && (
            <div className={styles.inputGroup}>
              <label className={styles.label}>
                <div className={styles.labelContent}>
                  <Lock size={16} className={styles.labelIcon} />
                  <span>{language === 'ru' ? 'Пароль' : 'Password'}</span>
                </div>
                <div className={styles.passwordWrapper}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className={styles.input}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={language === 'ru' ? 'Минимум 6 символов' : 'Minimum 6 characters'}
                    minLength={6}
                    required
                  />
                  <button
                    type="button"
                    className={styles.passwordToggle}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </label>
            </div>
          )}

          {error && (
            <div className={styles.error}>
              <span>{error}</span>
            </div>
          )}
          
          {success && (
            <div className={styles.success}>
              <span>{success}</span>
            </div>
          )}

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? (
              <div className={styles.loadingSpinner} />
            ) : (
              <span>
                {loading 
                  ? (language === 'ru' ? 'Подождите…' : 'Please wait…')
                  : mode === 'signup' 
                  ? (language === 'ru' ? 'Зарегистрироваться' : 'Sign up')
                  : mode === 'reset' 
                  ? (language === 'ru' ? 'Отправить письмо' : 'Send email')
                  : (language === 'ru' ? 'Войти' : 'Sign in')}
              </span>
            )}
          </button>
        </form>

        <div className={styles.switchMode}>
          {mode === 'reset' ? (
            <div className={styles.switchContent}>
              <span className={styles.switchText}>
                {language === 'ru' ? 'Вспомнили пароль?' : 'Remember password?'}
              </span>
              <button className={styles.linkBtn} onClick={() => { setMode('signin'); resetState(); }}>
                {language === 'ru' ? 'Вернуться ко входу' : 'Back to login'}
              </button>
            </div>
          ) : mode === 'signup' ? (
            <div className={styles.switchContent}>
              <span className={styles.switchText}>
                {language === 'ru' ? 'Уже есть аккаунт?' : 'Already have an account?'}
              </span>
              <button className={styles.linkBtn} onClick={() => { setMode('signin'); resetState(); }}>
                {language === 'ru' ? 'Войти' : 'Sign in'}
              </button>
            </div>
          ) : (
            <div className={styles.switchContent}>
              <div className={styles.switchTextCenter}>
                {language === 'ru' ? 'Нет аккаунта?' : 'No account?'}
              </div>
              <div className={styles.switchRow}>
                <button className={styles.linkBtn} onClick={() => { setMode('signup'); resetState(); }}>
                  {language === 'ru' ? 'Зарегистрироваться' : 'Sign up'}
                </button>
                <button className={styles.linkBtn} onClick={() => { setMode('reset'); resetState(); }}>
                  {language === 'ru' ? 'Забыли пароль?' : 'Forgot password?'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OwnerRegistrationModal;
