import React, { useEffect, useRef } from 'react';
import { motion, useInView, useAnimation } from 'framer-motion';

const AdvantagesSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
  const controls = useAnimation();

  useEffect(() => {
    if (isInView) {
      controls.start('visible');
    }
  }, [isInView, controls]);

  const advantages = [
    {
      title: "Гибкая оплата",
      description: "Оплата возможна в рублях, тайских батах и криптовалютах",
      icon: "fas fa-money-bill-wave",
      color: "#16a34a",
      delay: 0.1
    },
    {
      title: "Помощь на дороге",
      description: "Помощь на дороге в случае аварии или поломки",
      icon: "fas fa-road",
      color: "#2563eb",
      delay: 0.2
    },
    {
      title: "Страховка",
      description: "Возможность оформить страховку от ущерба третьим лицам",
      icon: "fas fa-shield-alt",
      color: "#dc2626",
      delay: 0.3
    },
    {
      title: "Комплектация",
      description: "Шлемы, держатель для телефона в комплекте, кофр по запросу",
      icon: "fas fa-gift",
      color: "#7e22ce",
      delay: 0.4
    },
    {
      title: "Без залога",
      description: "Не нужен паспорт в залог при аренде скутера",
      icon: "fas fa-passport",
      color: "#ea580c",
      delay: 0.5
    },
    {
      title: "Доставка",
      description: "Доставка в любую точку острова в удобное для вас время",
      icon: "fas fa-truck",
      color: "#0891b2",
      delay: 0.6
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { 
      opacity: 0, 
      y: 50,
      rotate: -5
    },
    visible: {
      opacity: 1,
      y: 0,
      rotate: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    }
  };

  const ratingVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        delay: 0.7
      }
    }
  };

  return (
    <section className="advantages-section" ref={ref}>
      <div className="advantages-container">
        <motion.div 
          className="section-header"
          initial={{ opacity: 0, y: 30 }}
          animate={controls}
          variants={{
            hidden: { opacity: 0, y: 30 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
          }}
        >
          <h2 className="section-title">Наши преимущества</h2>
          <p className="section-subtitle">Уникальные условия аренды, которые делают нас лучшими</p>
        </motion.div>

        <div className="advantages-content">
          <motion.div 
            className="advantages-grid"
            variants={containerVariants}
            initial="hidden"
            animate={controls}
          >
            {advantages.map((advantage, index) => (
              <motion.div 
                key={index}
                className="advantage-card"
                variants={itemVariants}
                whileHover={{ 
                  y: -10, 
                  rotate: index % 2 === 0 ? 1 : -1,
                  transition: { duration: 0.3 }
                }}
                style={{ 
                  '--accent-color': advantage.color,
                  '--delay': advantage.delay
                }}
              >
                <div className="card-bg"></div>
                <div className="advantage-icon">
                  <i className={advantage.icon}></i>
                </div>
                <h3>{advantage.title}</h3>
                <p>{advantage.description}</p>
                <div className="card-decoration">
                  <div className="decoration-circle"></div>
                  <div className="decoration-line"></div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <motion.div 
            className="ratings-container"
            variants={ratingVariants}
            initial="hidden"
            animate={controls}
          >
            <h3 className="ratings-title">Нас высоко оценивают</h3>
            <div className="ratings-widgets">
              <motion.a 
                href="https://maps.google.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="rating-widget"
                whileHover={{ 
                  scale: 1.05,
                  transition: { duration: 0.2 }
                }}
                whileTap={{ scale: 0.95 }}
              >
                <div className="rating-platform">
                  <i className="fab fa-google"></i>
                  <span>Google Maps</span>
                </div>
                <div className="rating-value">
                  <span className="stars">★★★★★</span>
                  <span className="score">4.98</span>
                </div>
              </motion.a>
              
              <motion.a 
                href="https://yandex.ru/maps" 
                target="_blank" 
                rel="noopener noreferrer"
                className="rating-widget"
                whileHover={{ 
                  scale: 1.05,
                  transition: { duration: 0.2 }
                }}
                whileTap={{ scale: 0.95 }}
              >
                <div className="rating-platform">
                  <i className="fab fa-yandex"></i>
                  <span>Яндекс Карты</span>
                </div>
                <div className="rating-value">
                  <span className="stars">★★★★★</span>
                  <span className="score">5.0</span>
                </div>
              </motion.a>
            </div>
          </motion.div>
        </div>
      </div>

      <style jsx>{`
        .advantages-section {
          padding: 6rem 1.5rem;
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          position: relative;
          overflow: hidden;
        }
        
        .advantages-container {
          max-width: 1200px;
          margin: 0 auto;
          position: relative;
        }
        
        .section-header {
          text-align: center;
          margin-bottom: 4rem;
        }
        
        .section-title {
          font-size: 2.8rem;
          font-weight: 700;
          color: #1f2937;
          margin-bottom: 1rem;
          font-family: 'Poppins', system-ui, sans-serif;
          background: linear-gradient(135deg, #16a34a 0%, #15803d 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        
        .section-subtitle {
          font-size: 1.2rem;
          color: #4b5563;
          max-width: 600px;
          margin: 0 auto;
          line-height: 1.6;
        }
        
        .advantages-content {
          display: grid;
          grid-template-columns: 1fr;
          gap: 4rem;
        }
        
        @media (min-width: 1024px) {
          .advantages-content {
            grid-template-columns: 3fr 1fr;
            align-items: start;
          }
        }
        
        .advantages-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 2rem;
          position: relative;
        }
        
        .advantage-card {
          background: white;
          border-radius: 1.5rem;
          padding: 2rem;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
          transition: all 0.4s ease;
          border: 1px solid #e5e7eb;
          height: 100%;
          display: flex;
          flex-direction: column;
          position: relative;
          overflow: hidden;
          transform-style: preserve-3d;
        }
        
        .advantage-card:nth-child(odd) {
          transform: rotate(-1deg);
        }
        
        .advantage-card:nth-child(even) {
          transform: rotate(1deg);
          margin-top: 1.5rem;
        }
        
        .advantage-card:hover {
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
          border-color: var(--accent-color);
        }
        
        .card-bg {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 6px;
          background: linear-gradient(90deg, var(--accent-color), transparent);
          opacity: 0.8;
        }
        
        .advantage-icon {
          width: 70px;
          height: 70px;
          border-radius: 18px;
          background: linear-gradient(135deg, var(--accent-color) 0%, rgba(var(--accent-color), 0.7) 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1.5rem;
          color: white;
          font-size: 1.8rem;
          position: relative;
          z-index: 2;
          box-shadow: 0 8px 20px rgba(var(--accent-color), 0.2);
        }
        
        .advantage-card h3 {
          font-size: 1.4rem;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 1rem;
          position: relative;
          z-index: 2;
        }
        
        .advantage-card p {
          color: #4b5563;
          line-height: 1.6;
          position: relative;
          z-index: 2;
        }
        
        .card-decoration {
          position: absolute;
          bottom: -10px;
          right: -10px;
          z-index: 1;
          opacity: 0.1;
          color: var(--accent-color);
        }
        
        .decoration-circle {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          border: 2px solid var(--accent-color);
          position: absolute;
          bottom: 0;
          right: 0;
        }
        
        .decoration-line {
          width: 40px;
          height: 2px;
          background-color: var(--accent-color);
          position: absolute;
          bottom: 20px;
          right: 20px;
          transform: rotate(45deg);
        }
        
        .ratings-container {
          background: white;
          border-radius: 1.5rem;
          padding: 2rem;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
          border: 1px solid #e5e7eb;
          position: sticky;
          top: 2rem;
        }
        
        .ratings-title {
          font-size: 1.4rem;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 1.5rem;
          text-align: center;
          position: relative;
        }
        
        .ratings-title:after {
          content: '';
          position: absolute;
          bottom: -8px;
          left: 50%;
          transform: translateX(-50%);
          width: 40px;
          height: 3px;
          background: linear-gradient(90deg, #16a34a, #15803d);
          border-radius: 3px;
        }
        
        .ratings-widgets {
          display: flex;
          flex-direction: column;
          gap: 1.2rem;
        }
        
        .rating-widget {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.2rem;
          border-radius: 1rem;
          background: #f8fafc;
          transition: all 0.3s ease;
          text-decoration: none;
          color: inherit;
          border: 1px solid #e5e7eb;
          cursor: pointer;
        }
        
        .rating-widget:hover {
          background: #f1f5f9;
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
          border-color: #16a34a;
        }
        
        .rating-platform {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          font-weight: 500;
          color: #1f2937;
        }
        
        .rating-platform i {
          font-size: 1.4rem;
        }
        
        .rating-platform i.fa-google {
          color: #4285F4;
        }
        
        .rating-platform i.fa-yandex {
          color: #FF0000;
        }
        
        .rating-value {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.3rem;
        }
        
        .stars {
          color: #f59e0b;
          font-size: 0.9rem;
        }
        
        .score {
          font-weight: 700;
          color: #1f2937;
          font-size: 1.2rem;
        }
        
        @media (max-width: 768px) {
          .advantages-content {
            grid-template-columns: 1fr;
          }
          
          .advantages-grid {
            grid-template-columns: 1fr;
          }
          
          .advantage-card:nth-child(odd),
          .advantage-card:nth-child(even) {
            transform: none;
            margin-top: 0;
          }
          
          .section-title {
            font-size: 2.2rem;
          }
        }
      `}</style>
    </section>
  );
};

export default AdvantagesSection;