import { Sparkles, Search } from 'lucide-react';

/**
 * Reusable pill search bar for text search (Phase 1).
 * Voice input will be added in Phase 2.
 */
export default function SearchBar({
  query,
  onQueryChange,
  onSubmit,
  inputRef,
  isLoading = false,
  compact = false,
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(query);
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={`flex items-center gap-gutter-xs sm:gap-gutter-sm w-full bg-light-surface border border-light-outline-variant rounded-full focus-within:border-light-primary focus-within:ring-2 focus-within:ring-light-primary-container transition-colors duration-state-change ease-state-change ${
        compact
          ? 'pl-gutter-md pr-gutter-xs py-gutter-xs shadow-sm'
          : 'pl-gutter-md sm:pl-gutter-lg pr-gutter-xs sm:pr-gutter-sm py-gutter-xs sm:py-gutter-sm shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)]'
      }`}
    >
      <Sparkles className="w-5 h-5 text-light-secondary shrink-0" aria-hidden="true" />

      <input
        id="minisearch-query"
        name="query"
        ref={inputRef}
        type="search"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        aria-label="Ask MiniSearch AI"
        placeholder="Ask anything... (e.g., What is Agentic AI?)"
        className="flex-1 min-w-0 bg-transparent border-0 p-0 text-body-md sm:text-body-lg font-body text-light-on-surface placeholder:text-light-outline focus:ring-0 focus:outline-none"
      />

      <button
        type="submit"
        disabled={isLoading}
        aria-label="Submit search"
        className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md sm:px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change shrink-0"
      >
        <Search className="w-[18px] h-[18px]" aria-hidden="true" />
        <span className="hidden sm:inline">{isLoading ? 'Searching...' : 'Search'}</span>
      </button>
    </form>
  );
}
