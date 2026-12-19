export default function Footer() {
  return (
    <footer className="w-full border-t border-light-outline-variant bg-light-surface">
      <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-sm text-light-on-surface-variant">
        <p className="font-body text-body-sm">
          MiniSearch AI — Built for curious students. No account needed.
        </p>
        <div className="flex items-center gap-gutter-lg">
          <a
            href="#privacy"
            className="font-label text-label-sm hover:text-light-on-surface transition-colors duration-state-change ease-state-change"
          >
            Privacy
          </a>
          <a
            href="#sources"
            className="font-label text-label-sm hover:text-light-on-surface transition-colors duration-state-change ease-state-change"
          >
            Sources
          </a>
          <a
            href="#help"
            className="font-label text-label-sm hover:text-light-on-surface transition-colors duration-state-change ease-state-change"
          >
            Help
          </a>
        </div>
      </div>
    </footer>
  );
}
