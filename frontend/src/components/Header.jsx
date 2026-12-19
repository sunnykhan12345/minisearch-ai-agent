export default function Header({ onLogoClick }) {
  return (
    <header className="w-full border-b border-light-outline-variant bg-light-surface">
      <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
        <a
          href="#top"
          onClick={(e) => {
            if (onLogoClick) {
              e.preventDefault();
              onLogoClick();
            }
          }}
          className="inline-flex items-center gap-gutter-sm shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md"
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-primary-container border border-light-outline-variant shrink-0">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.5" stroke="#1D4ED8" strokeWidth="2.2" />
              <path
                d="M15.5 15.5L20 20"
                stroke="#1D4ED8"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M10.5 7.2L11.2 9.2L13.2 9.9L11.2 10.6L10.5 12.6L9.8 10.6L7.8 9.9L9.8 9.2L10.5 7.2Z"
                fill="#6D28D9"
              />
            </svg>
          </span>
          <span className="font-title text-title-md text-light-on-surface tracking-tight">
            MiniSearch AI
          </span>
        </a>

        <nav aria-label="Primary navigation" className="flex items-center gap-gutter-sm sm:gap-gutter-lg">
          <a
            href="#how-it-works"
            className="font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change ease-state-change"
          >
            How it works
          </a>
          <a
            href="#agents"
            className="font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change ease-state-change"
          >
            Agents
          </a>
          <a
            href="#about"
            className="hidden sm:inline-block font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change ease-state-change"
          >
            About
          </a>
        </nav>
      </div>
    </header>
  );
}
