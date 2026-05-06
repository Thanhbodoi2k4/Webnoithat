import Hero from '../components/Layout/Hero';
import InteriorStudio from '../components/Layout/InteriorStudio';
import PremiumShowcase from '../components/Layout/PremiumShowcase';
import ProductGallery from '../components/Layout/ProductGallery';

const HomePage = () => {
  return (
    <>
      <Hero />
      <PremiumShowcase />
      <ProductGallery />
      <InteriorStudio />
    </>
  );
};

export default HomePage;
