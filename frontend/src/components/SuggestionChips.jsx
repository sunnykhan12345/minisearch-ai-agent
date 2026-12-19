import { TrendingUp } from 'lucide-react';

const POPULAR_SUGGESTIONS = [
  'Explain CRISPR gene editing',
  'Eigenvalues & eigenvectors guide',
  'Quiet study cafes near campus',
  'Best budget laptops for CS majors',
];

/**
 * Clickable popular search pills shown on the homepage.
 */
export default function SuggestionChips({ onSelectSuggestion }) {
  return (
    <section
      aria-label="Popular searches"
      className="w-full max-w-2xl pt-gutter-md flex flex-col items-center gap-gutter-sm"
    >
      <div className="flex items-center gap-gutter-xs text-light-on-surface-variant">
        <TrendingUp className="w-4 h-4 text-light-secondary" aria-hidden="true" />
        <span className="font-label text-label-sm">Popular searches for students</span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
        {POPULAR_SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => onSelectSuggestion(suggestion)}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-md hover:border-light-primary hover:bg-light-primary-container hover:text-light-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change"
          >
            <span>{suggestion}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
