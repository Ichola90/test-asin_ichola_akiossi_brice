import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import HeroTitle from "@/components/sevices/HeroTitle";
import OffersContent from "@/components/sevices/OffersContent";
import Reveal from "@/components/animation/Reveal";

export default function OffersPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-white">
        <Reveal delay={100} className="w-full ">
          <HeroTitle />
          <OffersContent />
        </Reveal>
      </main>
      <Footer />
    </>
  );
}
