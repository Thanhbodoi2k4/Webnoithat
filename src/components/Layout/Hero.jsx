import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, PhoneCall, Sparkles } from 'lucide-react';
import SakuraCanvas from '../UI/SakuraCanvas';
import heroBg from '../../assets/pexels-ranamatloob567-35203561.jpg';
import styles from './Hero.module.css';

const Hero = () => {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, 150]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);
  const scale = useTransform(scrollY, [0, 500], [1, 1.05]);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className={styles.hero} id="home">
      <SakuraCanvas />

      <motion.div className={styles.imageContainer} style={{ y: y1, scale }}>
        <div 
          className={styles.heroImage} 
          style={{ backgroundImage: `url(${heroBg})` }}
        />
        <div className={styles.overlay} />
      </motion.div>

      <div className={styles.content}>
        <motion.span
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className={styles.subtitle}
        >
          Nội Thất Đình Thanh
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className={styles.title}
        >
          Kiệt Tác <span>Không Gian Sống</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.6 }}
          className={styles.description}
        >
          Thiết kế, sản xuất và hoàn thiện nội thất cao cấp cho villa, penthouse,
          showroom và căn hộ cần một chuẩn sống chỉn chu đến từng chi tiết.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.8 }}
          className={styles.actions}
        >
          <button className={styles.primaryBtn} onClick={() => scrollTo('collection')}>
            <Sparkles size={18} />
            <span>Khám phá bộ sưu tập</span>
            <ArrowRight size={18} />
          </button>
          <button className={styles.secondaryBtn} onClick={() => scrollTo('contact')}>
            <PhoneCall size={18} />
            <span>Đặt lịch tư vấn</span>
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 1 }}
          className={styles.stats}
        >
          <div>
            <strong>15+</strong>
            <span>Năm xưởng thủ công</span>
          </div>
          <div>
            <strong>2.000+</strong>
            <span>Dự án hoàn thiện</span>
          </div>
          <div>
            <strong>4K</strong>
            <span>Độ phân giải siêu nét</span>
          </div>
        </motion.div>
      </div>

      <motion.div style={{ opacity }} className={styles.scrollIndicator}>
        <div className={styles.mouse}>
          <div className={styles.wheel} />
        </div>
        <span>Cuộn để trải nghiệm</span>
      </motion.div>
    </section>
  );
};

export default Hero;