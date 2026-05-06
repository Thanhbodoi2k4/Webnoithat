import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

// High-quality Sakura Petal SVG encoded as Data URI for crisp rendering
const SAKURA_PETAL_SVG = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="sakuraGrad" x1="20%" y1="20%" x2="80%" y2="80%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="40%" stop-color="#ffc1cc"/>
      <stop offset="100%" stop-color="#ff9eb5"/>
    </linearGradient>
    <filter id="shadow">
      <feDropShadow dx="1" dy="2" stdDeviation="2" flood-opacity="0.1"/>
    </filter>
  </defs>
  <path d="M50,90 C15,75 5,40 15,20 C22,5 40,5 48,18 C50,22 50,22 52,18 C60,5 78,5 85,20 C95,40 85,75 50,90 Z" 
        fill="url(#sakuraGrad)" 
        filter="url(#shadow)" 
        opacity="0.95"/>
</svg>
`)}`;

const SakuraCanvas = () => {
  const canvasRef = useRef(null);
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 600], [1, 0]);
  const [isVisible, setIsVisible] = useState(true);

  // Manage visibility to save performance
  useEffect(() => {
    return scrollY.onChange((latest) => {
      setIsVisible(latest < 800);
    });
  }, [scrollY]);

  useEffect(() => {
    if (!isVisible) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let petals = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    window.addEventListener('resize', resize);
    resize();

    class Petal {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height - canvas.height;
        this.size = Math.random() * 16 + 12; // Size variation for depth
        this.speedY = Math.random() * 1.5 + 0.8;
        
        // Horizontal swaying (Wind / Sine wave)
        this.speedX = Math.random() * 2 - 1;
        this.angle = Math.random() * Math.PI * 2;
        this.spin = Math.random() < 0.5 ? 1 : -1;
        this.spinSpeed = Math.random() * 0.05 + 0.02;

        // 3D Rotation (Flip)
        this.rotationZ = Math.random() * 360;
        this.rotationSpeedZ = Math.random() * 2 - 1;
        this.flip = Math.random() * Math.PI * 2;
        this.flipSpeed = Math.random() * 0.03 + 0.01;
      }

      update() {
        // Vertical and horizontal falling
        this.y += this.speedY;
        this.angle += this.spin * this.spinSpeed;
        
        // Swaying effect using sine wave
        this.x += this.speedX + Math.sin(this.angle) * 0.8;

        // Rotations
        this.rotationZ += this.rotationSpeedZ;
        this.flip += this.flipSpeed;

        // Reset if goes off screen
        if (this.y > canvas.height + this.size) {
          this.y = -this.size;
          this.x = Math.random() * canvas.width;
        }
        if (this.x > canvas.width + this.size) {
          this.x = -this.size;
        } else if (this.x < -this.size) {
          this.x = canvas.width + this.size;
        }
      }

      draw(petalImg) {
        if (!petalImg.complete || petalImg.naturalWidth === 0) return;

        ctx.save();
        ctx.translate(this.x, this.y);
        
        // 3D Flip effect (scaling Y or X to simulate rotation in 3D space)
        ctx.scale(Math.sin(this.flip), 1);
        
        // 2D Rotation Z
        ctx.rotate((this.rotationZ * Math.PI) / 180);
        
        // Draw image centered
        ctx.drawImage(
          petalImg, 
          -this.size / 2, 
          -this.size / 2, 
          this.size, 
          this.size
        );
        
        ctx.restore();
      }
    }

    const initPetals = () => {
      petals = [];
      // Adjust density for better look
      const petalCount = Math.floor(canvas.width / 20); 
      for (let i = 0; i < petalCount; i++) {
        petals.push(new Petal());
      }
    };

    // Load Petal Image
    const petalImg = new Image();
    petalImg.onload = () => {
      initPetals();
    };
    petalImg.src = SAKURA_PETAL_SVG;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const petal of petals) {
        petal.update();
        petal.draw(petalImg);
      }
      if (isVisible) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isVisible]);

  return (
    <motion.canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 9999, // Đảm bảo rơi trên toàn bộ các thành phần của trang
        opacity
      }}
    />
  );
};

export default SakuraCanvas;