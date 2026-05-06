import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Armchair,
  BedDouble,
  BriefcaseBusiness,
  CheckCircle2,
  Hammer,
  Mail,
  MapPin,
  PencilRuler,
  PhoneCall,
  Ruler,
  ShieldCheck,
  Sparkles,
  Truck,
  Utensils,
} from 'lucide-react';
import { formatCurrency } from '../../data/products';
import styles from './InteriorStudio.module.css';

const roomPresets = [
  {
    key: 'living',
    label: 'Phòng khách',
    icon: Armchair,
    image: '/luxury_sofa_hero.png',
    base: 260000000,
    scope: ['Sofa module', 'Bàn trà', 'Kệ TV', 'Đèn decor', 'Thảm nhập khẩu'],
  },
  {
    key: 'bedroom',
    label: 'Phòng ngủ',
    icon: BedDouble,
    image: '/bed.png',
    base: 210000000,
    scope: ['Giường master', 'Tủ áo', 'Tab đầu giường', 'Bàn trang điểm', 'Rèm & đèn'],
  },
  {
    key: 'dining',
    label: 'Bếp & ăn',
    icon: Utensils,
    image: '/assets/images/showroom.png',
    base: 340000000,
    scope: ['Tủ bếp', 'Đảo bếp', 'Bàn ăn', 'Ghế ăn', 'Phụ kiện bếp'],
  },
  {
    key: 'office',
    label: 'Văn phòng',
    icon: BriefcaseBusiness,
    image: '/assets/images/craftsmanship.png',
    base: 180000000,
    scope: ['Bàn executive', 'Ghế da', 'Kệ sách', 'Tủ hồ sơ', 'Ốp tường'],
  },
];

const materialPalettes = [
  {
    key: 'walnut',
    label: 'Walnut ấm',
    multiplier: 1,
    colors: ['#4f321f', '#8c6546', '#c6a06c', '#efe4d2'],
  },
  {
    key: 'marble',
    label: 'Marble lạnh',
    multiplier: 1.18,
    colors: ['#111111', '#89847d', '#d8d0c2', '#f5f0e8'],
  },
  {
    key: 'champagne',
    label: 'Champagne',
    multiplier: 1.12,
    colors: ['#2c2721', '#b99252', '#d9bf84', '#f1eadb'],
  },
  {
    key: 'moss',
    label: 'Moss modern',
    multiplier: 1.06,
    colors: ['#14241d', '#2f4a39', '#907a53', '#e8dcc7'],
  },
];

const serviceItems = [
  {
    icon: Ruler,
    title: 'Khảo sát hiện trạng',
    text: 'Đo đạc mặt bằng, ánh sáng, lối đi, vị trí điện nước và nhu cầu lưu trữ.',
  },
  {
    icon: PencilRuler,
    title: 'Thiết kế 3D',
    text: 'Lên phối cảnh, bảng vật liệu, kích thước sản xuất và ngân sách theo từng hạng mục.',
  },
  {
    icon: Hammer,
    title: 'Sản xuất tại xưởng',
    text: 'Gia công gỗ, đá, kim loại, da vải và kiểm bề mặt trước khi đóng gói.',
  },
  {
    icon: Truck,
    title: 'Giao lắp chuẩn dự án',
    text: 'Lắp đặt theo lịch, cân chỉnh ray bản lề, vệ sinh và bàn giao nghiệm thu.',
  },
  {
    icon: ShieldCheck,
    title: 'Bảo hành dài hạn',
    text: 'Theo dõi bảo trì bề mặt, phụ kiện, kết cấu và hỗ trợ nâng cấp sau bàn giao.',
  },
];

const processSteps = [
  ['01', 'Brief', 'Chốt nhu cầu, phong cách, ngân sách và timeline.'],
  ['02', 'Concept', 'Dựng moodboard, layout, phối cảnh và bảng vật liệu.'],
  ['03', 'Production', 'Chốt bản vẽ kỹ thuật, sản xuất, kiểm phẩm tại xưởng.'],
  ['04', 'Install', 'Giao lắp, nghiệm thu, bảo hành và chăm sóc sau bàn giao.'],
];

const InteriorStudio = () => {
  const [selectedRoom, setSelectedRoom] = useState(roomPresets[0]);
  const [selectedPalette, setSelectedPalette] = useState(materialPalettes[0]);
  const [investmentLevel, setInvestmentLevel] = useState(3);
  const [submitted, setSubmitted] = useState(false);

  const estimate = useMemo(() => {
    const levelMultiplier = 0.72 + investmentLevel * 0.18;
    return Math.round(selectedRoom.base * selectedPalette.multiplier * levelMultiplier);
  }, [investmentLevel, selectedPalette, selectedRoom]);

  const Icon = selectedRoom.icon;

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <section className={styles.studioSection} id="services">
      <div className={styles.container}>
        <div className={styles.header}>
          <span>Interior Studio</span>
          <h2>Thiết kế trọn gói từ concept đến bàn giao</h2>
          <p>
            Chọn không gian, mức đầu tư và bảng vật liệu để xem gói nội thất gợi ý trước khi đặt lịch
            khảo sát.
          </p>
        </div>

        <div className={styles.studioBoard}>
          <motion.div
            className={styles.visualPanel}
            key={selectedRoom.key}
            initial={{ opacity: 0.65, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45 }}
          >
            <img src={selectedRoom.image} alt={selectedRoom.label} />
            <div className={styles.visualOverlay}>
              <Icon size={30} />
              <strong>{selectedRoom.label}</strong>
              <span>{formatCurrency(estimate)}</span>
            </div>
          </motion.div>

          <div className={styles.controlPanel}>
            <div className={styles.roomTabs}>
              {roomPresets.map((room) => {
                const RoomIcon = room.icon;
                return (
                  <button
                    type="button"
                    key={room.key}
                    className={selectedRoom.key === room.key ? styles.activeTab : ''}
                    onClick={() => setSelectedRoom(room)}
                  >
                    <RoomIcon size={18} />
                    <span>{room.label}</span>
                  </button>
                );
              })}
            </div>

            <div className={styles.scopeList}>
              {selectedRoom.scope.map((item) => (
                <span key={item}>
                  <CheckCircle2 size={17} />
                  {item}
                </span>
              ))}
            </div>

            <div className={styles.paletteBlock}>
              <div className={styles.blockTitle}>
                <Sparkles size={18} />
                <span>Vật liệu chủ đạo</span>
              </div>
              <div className={styles.paletteGrid}>
                {materialPalettes.map((palette) => (
                  <button
                    type="button"
                    key={palette.key}
                    className={selectedPalette.key === palette.key ? styles.activePalette : ''}
                    onClick={() => setSelectedPalette(palette)}
                  >
                    <span>{palette.label}</span>
                    <i>
                      {palette.colors.map((color) => (
                        <b key={color} style={{ backgroundColor: color }} />
                      ))}
                    </i>
                  </button>
                ))}
              </div>
            </div>

            <label className={styles.investment}>
              <span>
                Mức đầu tư <strong>{investmentLevel}/5</strong>
              </span>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={investmentLevel}
                onChange={(event) => setInvestmentLevel(Number(event.target.value))}
              />
            </label>
          </div>
        </div>

        <div className={styles.serviceGrid}>
          {serviceItems.map((item) => {
            const ServiceIcon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                className={styles.serviceItem}
              >
                <ServiceIcon size={24} />
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </motion.div>
            );
          })}
        </div>

        <div className={styles.processSection} id="process">
          <div className={styles.processHeader}>
            <span>Workflow</span>
            <h2>Quy trình dự án rõ từng mốc</h2>
          </div>
          <div className={styles.processGrid}>
            {processSteps.map(([number, title, text]) => (
              <div key={number}>
                <strong>{number}</strong>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.contactSection} id="contact">
          <div className={styles.contactInfo}>
            <span>Đặt lịch tư vấn</span>
            <h2>Bắt đầu bằng bản brief không gian của bạn</h2>
            <p>
              Đội thiết kế sẽ dựa trên mặt bằng, phong cách sống, ngân sách và timeline để gợi ý phương
              án phù hợp.
            </p>
            <div className={styles.contactRows}>
              <span>
                <PhoneCall size={18} />
                0900 000 000
              </span>
              <span>
                <Mail size={18} />
                studio@dinhthanh.vn
              </span>
              <span>
                <MapPin size={18} />
                Showroom Nội Thất Đình Thanh
              </span>
            </div>
          </div>

          <form className={styles.contactForm} onSubmit={handleSubmit}>
            {submitted ? (
              <div className={styles.formDone}>
                <CheckCircle2 size={28} />
                <strong>Đã lưu yêu cầu tư vấn.</strong>
                <span>Thông tin được giữ trong phiên làm việc này để đội studio tiếp tục xử lý.</span>
              </div>
            ) : (
              <>
                <input placeholder="Họ tên" required />
                <input placeholder="Số điện thoại" required />
                <select defaultValue="">
                  <option value="" disabled>
                    Loại không gian
                  </option>
                  {roomPresets.map((room) => (
                    <option key={room.key}>{room.label}</option>
                  ))}
                  <option>Trọn gói căn hộ/villa</option>
                </select>
                <textarea rows="5" placeholder="Diện tích, phong cách, ngân sách, thời gian mong muốn" />
                <button type="submit">
                  <PhoneCall size={18} />
                  Gửi brief tư vấn
                </button>
              </>
            )}
          </form>
        </div>
      </div>
    </section>
  );
};

export default InteriorStudio;
