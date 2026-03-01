import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function ProductNotFound() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-white flex flex-col items-center justify-center text-center px-6">
        <div className="max-w-md">
          <p className="text-7xl font-bold text-gray-100 mb-4" style={{ fontFamily: "var(--font-display)" }}>404</p>
          <h1 className="text-2xl font-semibold text-charcoal mb-3" style={{ fontFamily: "var(--font-display)" }}>
            Product Not Found
          </h1>
          <p className="text-sm text-charcoal-light mb-8 leading-relaxed">
            The product you are looking for may have been removed, renamed, or is temporarily unavailable.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/"
              className="px-6 py-3 bg-charcoal text-white text-sm font-semibold rounded-xl hover:bg-charcoal-light transition-colors"
            >
              Back to Home
            </Link>
            <Link
              href="/collections/fabrics"
              className="px-6 py-3 border border-charcoal text-charcoal text-sm font-semibold rounded-xl hover:bg-charcoal hover:text-white transition-colors"
            >
              Browse Fabrics
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
