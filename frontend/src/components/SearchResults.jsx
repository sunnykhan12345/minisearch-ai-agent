import {
  Sparkles,
  Globe,
  HelpCircle,
  ArrowLeft,
  Image as ImageIcon,
  AlertCircle,
  Loader2,
  ExternalLink,
  Info,
} from 'lucide-react';

/**
 * Turns inline [1] or [1, 2] markers into clickable source links.
 */
function CitedText({ text, citations = [] }) {
  if (!text) return null;
  const parts = text.split(/(\[\d+(?:\s*,\s*\d+)*\])/g);

  return (
    <>
      {parts.map((part, idx) => {
        const match = part.match(/^\[(\d+(?:\s*,\s*\d+)*)\]$/);
        if (!match) return <span key={idx}>{part}</span>;

        const indices = match[1]
          .split(',')
          .map((n) => Number(n.trim()))
          .filter((n) => !Number.isNaN(n));

        return (
          <span key={idx} className="inline-flex flex-wrap items-center gap-0.5 ml-1">
            {indices.map((citeIndex) => {
              const citation = citations.find((c) => c.index === citeIndex);
              if (!citation?.url) {
                return (
                  <span
                    key={citeIndex}
                    className="inline-block px-1.5 rounded bg-ai-tint text-light-secondary font-mono text-mono-sm"
                  >
                    [{citeIndex}]
                  </span>
                );
              }

              return (
                <a
                  key={citeIndex}
                  href={citation.url}
                  target="_blank"
                  rel="noreferrer"
                  title={citation.title}
                  className="inline-block px-1.5 rounded bg-light-primary-container text-light-primary hover:bg-light-primary hover:text-light-on-primary font-mono text-mono-sm transition-colors duration-state-change"
                >
                  [{citeIndex}]
                </a>
              );
            })}
          </span>
        );
      })}
    </>
  );
}

/**
 * Clean single-column search results view:
 * AI Answer + Images (when Images tab active) + Web Sources + Related Questions.
 */
export default function SearchResults({
  submittedQuery,
  activeCategory,
  searchData,
  isLoading,
  errorMessage,
  onSelectSuggestion,
  onRetry,
  onResetHome,
}) {
  const answer = searchData?.answer;
  const citations = answer?.citations || [];
  const webResults = searchData?.results || [];
  const images = searchData?.images || [];
  const relatedQuestions = searchData?.relatedQuestions || [];
  const warnings = searchData?.warnings || [];

  return (
    <section
      aria-label="Search results"
      className="w-full max-w-4xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg flex flex-col gap-gutter-lg"
    >
      {/* Query Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-md border-b border-light-outline-variant">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-ai-tint border border-ai-border text-light-on-secondary-container font-label text-label-sm">
            <Sparkles className="w-3.5 h-3.5 text-light-secondary" aria-hidden="true" />
            <span>{activeCategory}</span>
          </span>
          <h1 className="font-headline text-title-lg sm:text-headline-md text-light-on-surface">
            {submittedQuery}
          </h1>
        </div>

        <button
          type="button"
          onClick={onResetHome}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface-variant font-label text-label-md hover:bg-light-surface-container-low hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>New search</span>
        </button>
      </div>

      {/* Error Banner */}
      {errorMessage && !isLoading && (
        <div
          role="alert"
          className="rounded-lg border border-light-error/30 bg-light-error-container/40 p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md"
        >
          <div className="flex items-start gap-gutter-sm">
            <AlertCircle className="w-5 h-5 text-light-error shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="font-title text-title-md text-light-on-surface">
                Could not reach search backend
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {errorMessage}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:opacity-90"
          >
            Try again
          </button>
        </div>
      )}

      {/* Optional Warning Banner */}
      {warnings.length > 0 && !isLoading && (
        <div
          role="status"
          className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-md flex items-start gap-gutter-sm"
        >
          <Info className="w-4 h-4 text-warning shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex flex-col gap-gutter-xs">
            {warnings.map((warn, idx) => (
              <p key={idx} className="font-body text-body-sm text-light-on-surface-variant">
                {warn}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* AI Answer Card */}
      <article className="rounded-lg border border-ai-border bg-ai-tint/40 p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-ai-tint border border-ai-border text-light-secondary">
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            )}
          </span>
          <div>
            <h2 className="font-title text-title-md text-light-on-surface">
              AI Answer
            </h2>
            <p className="font-label text-label-sm text-light-on-surface-variant">
              {isLoading
                ? 'Searching the web and preparing answer...'
                : answer?.usedAI
                  ? 'Summarized from live web sources'
                  : 'Summary from web results'}
            </p>
          </div>
        </div>

        <div className="rounded-md border border-light-outline-variant bg-light-surface p-gutter-md flex flex-col gap-gutter-md">
          {isLoading ? (
            <div className="flex flex-col gap-gutter-sm animate-pulse">
              <div className="h-4 w-3/4 rounded bg-light-surface-container" />
              <div className="h-4 w-full rounded bg-light-surface-container" />
              <div className="h-4 w-2/3 rounded bg-light-surface-container" />
            </div>
          ) : (
            <>
              <p className="font-body text-body-md text-light-on-surface leading-relaxed">
                <CitedText text={answer?.summary} citations={citations} />
              </p>

              {answer?.keyFacts?.length > 0 && (
                <ul className="list-disc pl-5 flex flex-col gap-gutter-xs font-body text-body-sm text-light-on-surface">
                  {answer.keyFacts.map((fact, idx) => (
                    <li key={idx}>
                      <CitedText text={fact} citations={citations} />
                    </li>
                  ))}
                </ul>
              )}

              {citations.length > 0 && (
                <div className="flex flex-wrap items-center gap-gutter-xs pt-gutter-sm border-t border-light-outline-variant">
                  <span className="font-label text-label-sm text-light-on-surface-variant mr-1">
                    Sources:
                  </span>
                  {citations.map((cite) => (
                    <a
                      key={cite.index}
                      href={cite.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-gutter-sm py-0.5 rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-label-sm hover:border-light-primary"
                    >
                      <span className="font-mono text-mono-sm">[{cite.index}]</span>
                      <span>{cite.source}</span>
                    </a>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </article>

      {/* Images Grid */}
      {!isLoading && (activeCategory === 'Images' || images.length > 0) && (
        <section
          aria-label="Image results"
          className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex items-center gap-gutter-sm text-light-on-surface">
            <ImageIcon className="w-5 h-5 text-light-primary" aria-hidden="true" />
            <h2 className="font-title text-title-md">Images</h2>
          </div>

          {images.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-md">
              {images.map((img, idx) => (
                <a
                  key={img.url || idx}
                  href={img.sourceUrl || img.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container-low"
                >
                  <img
                    src={img.thumbnail || img.url}
                    alt={img.title || submittedQuery}
                    loading="lazy"
                    className="w-full aspect-video object-cover group-hover:scale-105 transition-transform duration-surface-enter"
                  />
                </a>
              ))}
            </div>
          ) : (
            <p className="font-body text-body-sm text-light-on-surface-variant">
              No images returned for &ldquo;{submittedQuery}&rdquo;.
            </p>
          )}
        </section>
      )}

      {/* Web Sources */}
      {!isLoading && webResults.length > 0 && (
        <section
          aria-label="Website search results"
          className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex items-center gap-gutter-sm">
            <Globe className="w-5 h-5 text-light-primary" aria-hidden="true" />
            <h2 className="font-title text-title-md text-light-on-surface">
              Web Sources
            </h2>
          </div>

          <div className="flex flex-col divide-y divide-light-outline-variant">
            {webResults.map((item, index) => (
              <a
                key={item.url || index}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="py-gutter-md first:pt-0 last:pb-0 flex flex-col gap-gutter-xs group"
              >
                <div className="flex items-center gap-gutter-sm font-mono text-mono-sm text-light-on-surface-variant">
                  <span className="text-light-primary">[{item.index || index + 1}]</span>
                  <span>{item.source || item.url}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </div>
                <p className="font-title text-title-md text-light-primary group-hover:underline">
                  {item.title}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {item.snippet}
                </p>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Related Questions */}
      {!isLoading && relatedQuestions.length > 0 && (
        <section
          aria-label="Related questions"
          className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex items-center gap-gutter-sm">
            <HelpCircle className="w-5 h-5 text-light-secondary" aria-hidden="true" />
            <h2 className="font-title text-title-md text-light-on-surface">
              Related Questions
            </h2>
          </div>
          <div className="flex flex-wrap gap-gutter-sm">
            {relatedQuestions.map((followUp) => (
              <button
                key={followUp}
                type="button"
                onClick={() => onSelectSuggestion(followUp)}
                className="inline-flex items-center px-gutter-md py-gutter-sm rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-md hover:border-light-primary hover:bg-light-primary-container hover:text-light-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change text-left"
              >
                {followUp}
              </button>
            ))}
          </div>
        </section>
      )}
    </section>
  );
}
