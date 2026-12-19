import { CloudSun, Droplets, Wind, ExternalLink } from 'lucide-react';

/**
 * Displays live Open-Meteo current weather and 3-day forecast.
 */
export default function WeatherCard({ weather }) {
  if (!weather) return null;

  return (
    <section
      aria-label="Weather forecast"
      className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-md"
    >
      <div className="flex flex-wrap items-start justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-primary-container text-light-primary">
            <CloudSun className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface">
              {weather.location}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {weather.condition} · Feels like {weather.feelsLikeC}°C
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="font-display text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">
            {weather.temperatureC}°C
          </p>
          <div className="flex items-center justify-end gap-gutter-md font-label text-label-sm text-light-on-surface-variant">
            <span className="inline-flex items-center gap-1">
              <Droplets className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
              {weather.humidityPercent}%
            </span>
            <span className="inline-flex items-center gap-1">
              <Wind className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
              {weather.windKmh} km/h
            </span>
          </div>
        </div>
      </div>

      {weather.forecast?.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
          {weather.forecast.map((day) => (
            <div
              key={day.date}
              className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-gutter-sm flex flex-col gap-gutter-xs"
            >
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                {day.date}
              </span>
              <span className="font-label text-label-md text-light-on-surface">
                {day.condition}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                {day.tempMin}°C – {day.tempMax}°C
              </span>
            </div>
          ))}
        </div>
      )}

      {weather.sourceUrl && (
        <div className="flex justify-end">
          <a
            href={weather.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary hover:underline"
          >
            <span>Source: Open-Meteo</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      )}
    </section>
  );
}
