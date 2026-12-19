import { Sparkles } from 'lucide-react';
import SearchBar from '../components/SearchBar';
import CategoryChips from '../components/CategoryChips';
import SuggestionChips from '../components/SuggestionChips';
import SearchResults from '../components/SearchResults';

/**
 * Main page that switches cleanly between the centered homepage hero
 * and the responsive search-results layout (Phase 1: text search).
 */
export default function HomePage({
  query,
  submittedQuery,
  activeCategory,
  userLocation,
  locationError,
  isLocating,
  searchData,
  isLoading,
  errorMessage,
  statusMessage,
  searchInputRef,
  onQueryChange,
  onSearch,
  onSelectCategory,
  onCitySubmit,
  onRequestBrowserLocation,
  onRetry,
  onResetHome,
}) {
  const isResultsView = Boolean(submittedQuery);

  if (isResultsView) {
    return (
      <main className="flex-1 flex flex-col bg-light-surface">
        {/* Compact Search Header for Results State */}
        <div className="w-full border-b border-light-outline-variant bg-light-surface-container-low/60">
          <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-md flex flex-col gap-gutter-md">
            <div className="max-w-3xl">
              <SearchBar
                query={query}
                onQueryChange={onQueryChange}
                onSubmit={onSearch}
                inputRef={searchInputRef}
                isLoading={isLoading}
                compact
              />
            </div>

            <CategoryChips
              activeCategory={activeCategory}
              onSelectCategory={onSelectCategory}
              align="start"
            />
          </div>
        </div>

        <SearchResults
          submittedQuery={submittedQuery}
          activeCategory={activeCategory}
          userLocation={userLocation}
          locationError={locationError}
          isLocating={isLocating}
          searchData={searchData}
          isLoading={isLoading}
          errorMessage={errorMessage}
          onSelectSuggestion={(text) => onSearch(text)}
          onCitySubmit={onCitySubmit}
          onRequestBrowserLocation={onRequestBrowserLocation}
          onRetry={onRetry}
          onResetHome={onResetHome}
        />
      </main>
    );
  }

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-gutter-md sm:px-gutter-lg py-section">
      <div className="w-full max-w-3xl mx-auto flex flex-col items-center text-center gap-gutter-lg">
        {/* Subtle Violet AI Badge */}
        <div className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-ai-tint border border-ai-border text-light-on-secondary-container">
          <Sparkles className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
          <span className="font-label text-label-sm">
            Multi-agent AI search · Text search ready
          </span>
        </div>

        {/* Centered Heading & Subtitle */}
        <div className="flex flex-col items-center gap-gutter-md">
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
            Ask anything. Discover everything.
          </h1>
          <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant max-w-xl text-pretty">
            MiniSearch AI understands your question, delegates research to specialized
            agents, and delivers verified answers with sources.
          </p>
        </div>

        {/* Primary Rounded Search Input & Category Shortcuts */}
        <div className="w-full max-w-2xl flex flex-col gap-gutter-md">
          <SearchBar
            query={query}
            onQueryChange={onQueryChange}
            onSubmit={onSearch}
            inputRef={searchInputRef}
            isLoading={isLoading}
          />

          <CategoryChips
            activeCategory={activeCategory}
            onSelectCategory={onSelectCategory}
            align="center"
          />
        </div>

        {/* Popular Search Suggestions */}
        <SuggestionChips onSelectSuggestion={(text) => onSearch(text)} />

        {/* Status Banner */}
        {statusMessage && (
          <div
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-full bg-ai-tint border border-ai-border text-light-on-secondary-container font-label text-label-md"
          >
            <Sparkles className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}
      </div>
    </main>
  );
}
