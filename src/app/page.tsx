import Header from "@/components/Header";
import FilterButton from "@/components/FilterButton";
import DynamicHomepage from "@/components/DynamicHomepage";
import Footer from "@/components/Footer";
import SocialProof from "@/components/SocialProof";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main>
        <FilterButton />
        <DynamicHomepage />
      </main>

      <Footer />

      <SocialProof />
    </div>
  );
}
