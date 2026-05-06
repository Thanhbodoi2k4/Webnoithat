import { motion } from 'framer-motion';
import { BadgeCheck, Gem, Layers3 } from 'lucide-react';
import styles from './PremiumShowcase.module.css';

const features = [
  {
    title: 'Showroom đẳng cấp',
    description:
      'Không gian trưng bày theo phong cách boutique, giúp khách hàng nhìn rõ tỷ lệ, ánh sáng, chất liệu và cách phối nội thất trước khi đặt làm.',
    image: '/assets/images/showroom.png',
    align: 'left',
    icon: Gem,
  },
  {
    title: 'Nghệ thuật chế tác',
    description:
      'Mỗi sản phẩm đi qua các công đoạn chọn vật liệu, xử lý bề mặt, may bọc, lắp ráp và kiểm phẩm để đạt độ hoàn thiện ổn định.',
    image: '/assets/images/craftsmanship.png',
    align: 'right',
    icon: BadgeCheck,
  },
  {
    title: 'Hệ sinh thái nội thất',
    description:
      'Từ sản phẩm lẻ đến thiết kế trọn gói, Đình Thanh đồng bộ sofa, bàn, tủ, ánh sáng, decor và giải pháp lưu trữ theo một concept chung.',
    image: '/assets/images/living-room.png',
    align: 'left',
    icon: Layers3,
  },
];

const PremiumShowcase = () => {
  return (
    <section className={styles.container} id="about">
      <div className={styles.header}>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className={styles.mainTitle}
        >
          Định nghĩa lại sự sang trọng
        </motion.h2>
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: '100px' }}
          viewport={{ once: true }}
          className={styles.divider}
        />
        <p className={styles.introText}>
          Nội Thất Đình Thanh xây dựng không gian sống như một dự án cá nhân hóa: đúng thẩm mỹ,
          đúng công năng, đúng ngân sách và có khả năng sử dụng bền lâu.
        </p>
      </div>

      <div className={styles.featureList}>
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <motion.div
              key={feature.title}
              className={`${styles.featureItem} ${feature.align === 'right' ? styles.reverse : ''}`}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-100px' }}
              transition={{ duration: 0.75, delay: index * 0.12 }}
            >
              <div className={styles.imageWrapper}>
                <img src={feature.image} alt={feature.title} className={styles.image} loading="lazy" />
                <div className={styles.imageOverlay} />
              </div>
              <div className={styles.contentWrapper}>
                <span className={styles.index}>0{index + 1}</span>
                <Icon className={styles.featureIcon} size={28} />
                <h3 className={styles.featureTitle}>{feature.title}</h3>
                <p className={styles.featureDesc}>{feature.description}</p>
                <a className={styles.learnMore} href="#services">
                  Xem dịch vụ
                </a>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className={styles.statsSection}>
        <div className={styles.statBox}>
          <span className={styles.statNumber}>15+</span>
          <span className={styles.statLabel}>Năm kinh nghiệm</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statNumber}>2.000+</span>
          <span className={styles.statLabel}>Dự án hoàn thành</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statNumber}>48h</span>
          <span className={styles.statLabel}>Phản hồi bản brief</span>
        </div>
      </div>
    </section>
  );
};

export default PremiumShowcase;
