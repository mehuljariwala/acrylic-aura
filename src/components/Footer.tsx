import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-gray-100 mt-8">
      {/* Social Links */}
      <div className="flex items-center justify-center gap-6 py-8">
        <a href="#" className="text-charcoal hover:text-charcoal-light transition-colors" aria-label="Facebook">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
          </svg>
        </a>
        <a href="#" className="text-charcoal hover:text-charcoal-light transition-colors" aria-label="Pinterest">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" />
          </svg>
        </a>
        <a href="#" className="text-charcoal hover:text-charcoal-light transition-colors" aria-label="Instagram">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
          </svg>
        </a>
        <a href="#" className="text-charcoal hover:text-charcoal-light transition-colors" aria-label="YouTube">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
          </svg>
        </a>
      </div>

      {/* Footer Links */}
      <div className="flex items-center justify-center gap-8 pb-6">
        <Link href="/contact" className="text-sm text-charcoal-light hover:text-charcoal transition-colors">
          Contact Us
        </Link>
        <Link href="/track-order" className="text-sm text-charcoal-light hover:text-charcoal transition-colors">
          Track Order
        </Link>
        <Link href="/account" className="text-sm text-charcoal-light hover:text-charcoal transition-colors">
          My Account
        </Link>
      </div>

      {/* Payment Methods */}
      <div className="flex items-center justify-center gap-4 pb-6 px-4 flex-wrap">
        {["GPay", "COD", "PhonePe", "PayTM", "VISA", "MasterCard"].map((method) => (
          <div
            key={method}
            className="flex items-center justify-center px-3 py-1.5 border border-gray-200 rounded text-[11px] text-gray-500 bg-gray-50"
          >
            {method}
          </div>
        ))}
      </div>

      {/* Trust Badge */}
      <div className="flex items-center justify-center gap-2 pb-4 px-4">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
        <span className="text-[11px] text-gray-400 tracking-wide">
          Guaranteed Safe &amp; Secure Checkout
        </span>
      </div>

      {/* Copyright */}
      <div className="border-t border-gray-100 py-4 text-center">
        <p className="text-[11px] text-gray-400">
          &copy; {new Date().getFullYear()} Acrylic Aura. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
