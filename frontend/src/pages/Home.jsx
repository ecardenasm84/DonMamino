import Header from "../components/layout/Header";
import Hero from "../components/home/Hero";
import CategoryStrip from "../components/home/CategoryStrip";
import FeaturedProducts from "../components/home/FeaturedProducts";
import Benefits from "../components/home/Benefits";

function Home() {
  return (
    <div className="min-h-screen bg-cremaClaro">
      <Header />
      <Hero />
      <CategoryStrip />
      <FeaturedProducts />
      <Benefits />
    </div>
  );
}

export default Home;
