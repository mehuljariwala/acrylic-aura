export default function FilterButton() {
  return (
    <div className="flex justify-end px-4 md:px-6 py-2">
      <button className="flex items-center gap-2 text-sm text-charcoal hover:text-charcoal-light transition-colors">
        <span>Show Filters</span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="8" y1="12" x2="20" y2="12" />
          <line x1="4" y1="18" x2="16" y2="18" />
          <circle cx="6" cy="6" r="2" fill="currentColor" />
          <circle cx="18" cy="12" r="2" fill="currentColor" />
          <circle cx="14" cy="18" r="2" fill="currentColor" />
        </svg>
      </button>
    </div>
  );
}
