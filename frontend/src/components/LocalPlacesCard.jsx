import { useState } from 'react';
import { MapPin, Navigation, Star, ExternalLink } from 'lucide-react';

/**
 * Displays local places results and handles location permission or manual city fallback.
 */
export default function LocalPlacesCard({
  places = [],
  needsLocation = false,
  userLocation,
  locationError,
  isLocating,
  onCitySubmit,
  onRequestBrowserLocation,
}) {
  const [cityInput, setCityInput] = useState(userLocation?.city || '');

  const handleCityFormSubmit = (e) => {
    e.preventDefault();
    if (cityInput.trim()) {
      onCitySubmit(cityInput);
    }
  };

  return (
    <section
      aria-label="Local places"
      className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"
    >
      <div className="flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <MapPin className="w-5 h-5 text-light-tertiary" aria-hidden="true" />
          <h2 className="font-title text-title-md text-light-on-surface">
            Local Places
          </h2>
        </div>

        {userLocation?.city && (
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            {userLocation.city}
          </span>
        )}
      </div>

      {/* Location Permission / Manual City Input */}
      {(needsLocation || places.length === 0) && (
        <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {needsLocation
              ? 'Allow browser location or enter your city to search nearby places.'
              : 'Need results for another city? Use your location or enter a city name.'}
          </p>

          <button
            type="button"
            disabled={isLocating}
            onClick={onRequestBrowserLocation}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:opacity-90 disabled:opacity-60"
          >
            <Navigation className="w-4 h-4" aria-hidden="true" />
            <span>{isLocating ? 'Getting location...' : 'Use my location'}</span>
          </button>

          {locationError && (
            <p role="alert" className="font-body text-body-sm text-light-error">
              {locationError}
            </p>
          )}

          <form onSubmit={handleCityFormSubmit} className="flex items-center gap-gutter-xs">
            <input
              id="local-city-input"
              name="city"
              type="text"
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              aria-label="Enter city name"
              placeholder="Or enter city (e.g., Islamabad)"
              className="flex-1 min-w-0 rounded-md border border-light-outline-variant bg-light-surface px-gutter-sm py-gutter-xs font-body text-body-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none"
            />
            <button
              type="submit"
              className="px-gutter-md py-gutter-xs rounded-md border border-light-outline-variant bg-light-surface font-label text-label-sm text-light-on-surface hover:bg-light-surface-container"
            >
              Apply
            </button>
          </form>
        </div>
      )}

      {/* Places List */}
      {places.length > 0 && (
        <div className="flex flex-col divide-y divide-light-outline-variant">
          {places.map((place, idx) => (
            <div
              key={place.id || place.name || idx}
              className="py-gutter-sm first:pt-0 last:pb-0 flex flex-col gap-gutter-xs"
            >
              <div className="flex items-start justify-between gap-gutter-sm">
                <p className="font-title text-title-md text-light-on-surface">
                  {place.name}
                </p>
                {place.openNow !== null && (
                  <span
                    className={`shrink-0 px-gutter-sm py-0.5 rounded-full font-label text-label-sm ${
                      place.openNow
                        ? 'bg-light-tertiary-container text-light-on-tertiary-container'
                        : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}
                  >
                    {place.openNow ? 'Open' : 'Closed'}
                  </span>
                )}
              </div>

              {place.address && (
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {place.address}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                {place.rating != null && (
                  <span className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface">
                    <Star className="w-3.5 h-3.5 text-warning fill-warning" aria-hidden="true" />
                    <span>{place.rating}</span>
                    {place.reviewCount != null && (
                      <span className="text-light-on-surface-variant">
                        ({place.reviewCount})
                      </span>
                    )}
                  </span>
                )}

                {place.url && (
                  <a
                    href={place.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary hover:underline"
                  >
                    <span>Maps</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
