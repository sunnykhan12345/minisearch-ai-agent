import {
  Sparkles,
  Globe,
  PlayCircle,
  HelpCircle,
  ArrowLeft,
  Image as ImageIcon,
  Newspaper,
  AlertCircle,
  Loader2,
  ExternalLink,
  Award,
  Info,
} from 'lucide-react';
import WeatherCard from './WeatherCard';
import LocalPlacesCard from './LocalPlacesCard';

const AGENT_LABELS = {
  webSearch: 'Web Search Agent',
  research: 'Research Agent',
  video: 'Video Agent',
  weather: 'Weather Agent',
  localSearch: 'Local Search Agent',
  recommendation: 'Recommendation Agent',
};

/**
 * Renders text while turning inline [1] or [1, 2, 3] markers into clickable source links.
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
                    className="inline-block px-1.5 py-0.2 rounded bg-ai-tint text-light-secondary font-mono text-mono-sm"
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
                  className="inline-block px-1.5 py-0.2 rounded bg-light-primary-container text-light-primary hover:bg-light-primary hover:text-light-on-primary font-mono text-mono-sm transition-colors duration-state-change"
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
 * Search-results state displaying multi-agent answers, citations, web links,
 * weather, videos, local places, recommendations, and honest error/warning states.
 */
export default function SearchResults({
  submittedQuery,
  activeCategory,
  userLocation,
  locationError,
  isLocating,
  searchData,
  isLoading,
  errorMessage,
  onSelectSuggestion,
  onCitySubmit,
  onRequestBrowserLocation,
  onRetry,
  onResetHome,
}) {
  const answer = searchData?.answer;
  const citations = answer?.citations || [];
  const webResults = searchData?.results || [];
  const images = searchData?.images || [];
  const videos = searchData?.videos || [];
  const places = searchData?.places || [];
  const weather = searchData?.weather || null;
  const recommendations = searchData?.recommendations || [];
  const relatedQuestions = searchData?.relatedQuestions || [];
  const warnings = searchData?.warnings || [];
  const agentsUsed = searchData?.agentsUsed || [];
  const needsLocation = Boolean(searchData?.needsLocation);

  const showVideosPanel =
    videos.length > 0 ||
    activeCategory === 'Videos' ||
    agentsUsed.includes('video');

  const showPlacesPanel =
    places.length > 0 ||
    needsLocation ||
    activeCategory === 'Places' ||
    agentsUsed.includes('localSearch');

  const showSidebar = showVideosPanel || showPlacesPanel;

  return (
    <section
      aria-label="Search results"
      className="w-full max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg flex flex-col gap-gutter-lg"
    >
      {/* Query Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-md border-b border-light-outline-variant">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-ai-tint border border-ai-border text-light-on-secondary-container font-label text-label-sm">
              <Sparkles className="w-3.5 h-3.5 text-light-secondary" aria-hidden="true" />
              <span>{activeCategory}</span>
            </span>
            <h1 className="font-headline text-title-lg sm:text-headline-md text-light-on-surface">
              {submittedQuery}
            </h1>
          </div>

          {agentsUsed.length > 0 && !isLoading && (
            <div className="flex flex-wrap items-center gap-gutter-xs pt-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Agents used:
              </span>
              {agentsUsed.map((agent) => (
                <span
                  key={agent}
                  className="px-gutter-sm py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant font-mono text-mono-sm"
                >
                  {AGENT_LABELS[agent] || agent}
                </span>
              ))}
            </div>
          )}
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

      {/* Fatal Backend Error */}
      {errorMessage && !isLoading && (
        <div
          role="alert"
          className="rounded-lg border border-light-error/30 bg-light-error-container/40 p-gutter-md sm:p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md"
        >
          <div className="flex items-start gap-gutter-sm">
            <AlertCircle
              className="w-5 h-5 text-light-error shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-gutter-xs">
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
            className="inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:opacity-90"
          >
            Try again
          </button>
        </div>
      )}

      {/* Non-fatal API / Missing Key Warnings */}
      {warnings.length > 0 && !isLoading && (
        <div
          role="status"
          className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-gutter-md flex items-start gap-gutter-sm"
        >
          <Info
            className="w-4 h-4 text-warning shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="flex flex-col gap-gutter-xs">
            {warnings.map((warn, idx) => (
              <p key={idx} className="font-body text-body-sm text-light-on-surface-variant">
                {warn}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Main Responsive Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <div
          className={`flex flex-col gap-gutter-lg ${
            showSidebar ? 'lg:col-span-8' : 'lg:col-span-12'
          }`}
        >
          {/* AI Answer Card */}
          <article className="rounded-lg border border-ai-border bg-ai-tint/40 p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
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
                      ? 'Orchestrator is running selected agents...'
                      : answer?.usedAI
                        ? 'Synthesized by AI from verified sources'
                        : 'Direct agent summary'}
                  </p>
                </div>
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

                  {answer?.disagreements && (
                    <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-gutter-sm">
                      <p className="font-label text-label-sm text-warning">
                        Note on differing sources
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {answer.disagreements}
                      </p>
                    </div>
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

          {/* Weather Card (when Weather Agent ran) */}
          {!isLoading && weather && <WeatherCard weather={weather} />}

          {/* Recommendations Card (when Recommendation Agent returned ranked items) */}
          {!isLoading && recommendations.length > 0 && (
            <section
              aria-label="Recommendations"
              className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"
            >
              <div className="flex items-center gap-gutter-sm">
                <Award className="w-5 h-5 text-light-secondary" aria-hidden="true" />
                <h2 className="font-title text-title-md text-light-on-surface">
                  Top Recommendations
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                {recommendations.map((rec, idx) => (
                  <div
                    key={rec.title || idx}
                    className="rounded-md border border-light-outline-variant bg-light-surface-container-low p-gutter-md flex flex-col justify-between gap-gutter-sm"
                  >
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-mono text-mono-sm text-light-secondary">
                        #{idx + 1}
                      </span>
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {rec.title}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {rec.reason}
                      </p>
                    </div>
                    {rec.url && (
                      <a
                        href={rec.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary hover:underline"
                      >
                        <span>View source</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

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

          {/* Web / News Sources */}
          {!isLoading && (webResults.length > 0 || activeCategory === 'News') && (
            <section
              aria-label="Website search results"
              className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"
            >
              <div className="flex items-center gap-gutter-sm">
                {activeCategory === 'News' ? (
                  <Newspaper className="w-5 h-5 text-light-primary" aria-hidden="true" />
                ) : (
                  <Globe className="w-5 h-5 text-light-primary" aria-hidden="true" />
                )}
                <h2 className="font-title text-title-md text-light-on-surface">
                  {activeCategory === 'News' ? 'Latest News Sources' : 'Web Sources'}
                </h2>
              </div>

              {webResults.length > 0 ? (
                <div className="flex flex-col divide-y divide-light-outline-variant">
                  {webResults.map((item, index) => (
                    <a
                      key={item.url || index}
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="py-gutter-md first:pt-0 last:pb-0 flex flex-col gap-gutter-xs group"
                    >
                      <div className="flex flex-wrap items-center gap-gutter-sm font-mono text-mono-sm text-light-on-surface-variant">
                        <span className="text-light-primary">[{item.index || index + 1}]</span>
                        <span>{item.source || item.url}</span>
                        {item.publishedDate && <span>· {item.publishedDate}</span>}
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
              ) : (
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  No news articles returned for this query.
                </p>
              )}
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
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-md hover:border-light-primary hover:bg-light-primary-container hover:text-light-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change text-left"
                  >
                    <span>{followUp}</span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Secondary Column: Videos & Local Places */}
        {showSidebar && !isLoading && (
          <aside className="lg:col-span-4 flex flex-col gap-gutter-lg">
            {showVideosPanel && (
              <section
                aria-label="Relevant videos"
                className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="flex items-center gap-gutter-sm">
                  <PlayCircle className="w-5 h-5 text-light-secondary" aria-hidden="true" />
                  <h2 className="font-title text-title-md text-light-on-surface">
                    Relevant Videos
                  </h2>
                </div>
                {videos.length > 0 ? (
                  <div className="flex flex-col gap-gutter-md">
                    {videos.map((video, idx) => (
                      <a
                        key={video.id || video.url || idx}
                        href={video.url}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex flex-col gap-gutter-xs rounded-md border border-light-outline-variant p-gutter-sm hover:border-light-primary transition-colors"
                      >
                        {video.thumbnail && (
                          <img
                            src={video.thumbnail}
                            alt={video.title}
                            loading="lazy"
                            className="w-full aspect-video object-cover rounded-sm"
                          />
                        )}
                        <p className="font-label text-label-md text-light-on-surface group-hover:text-light-primary">
                          {video.title}
                        </p>
                        {video.channelTitle && (
                          <span className="font-body text-body-sm text-light-on-surface-variant">
                            {video.channelTitle}
                          </span>
                        )}
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    YouTube video results are not enabled yet. Add a YouTube Data API
                    key on the backend to show video cards here.
                  </p>
                )}
              </section>
            )}

            {showPlacesPanel && (
              <LocalPlacesCard
                places={places}
                needsLocation={needsLocation}
                userLocation={userLocation}
                locationError={locationError}
                isLocating={isLocating}
                onCitySubmit={onCitySubmit}
                onRequestBrowserLocation={onRequestBrowserLocation}
              />
            )}
          </aside>
        )}
      </div>
    </section>
  );
}
