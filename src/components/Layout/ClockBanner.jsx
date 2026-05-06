import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import styles from './ClockBanner.module.css';

const LuxuryClockBanner = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    });
  };

  return (
    <section className={styles.clockSection}>
      <div className={styles.container}>
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          className={styles.clockWrapper}
        >
          <div className={styles.glassCard}>
            <div className={styles.timeLabel}>THỜI GIAN HIỆN TẠI</div>
            <div className={styles.digitalClock}>{formatTime(time)}</div>
            <div className={styles.divider}></div>
            <p className={styles.philosophicalQuote}>
              "Thời gian là vàng bạc, không gian sống là vĩnh cửu."
            </p>
            <div className={styles.brandSignature}>Đình Thanh Luxury</div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default LuxuryClockBanner;
