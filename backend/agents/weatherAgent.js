import { fetchWeather } from '../services/weatherService.js';

/**
 * Weather Agent: retrieves current weather and 3-day forecast from Open-Meteo.
 */
export async function runWeatherAgent({ city, location }) {
  const response = await fetchWeather({
    city: location?.city || city,
    lat: location?.lat,
    lon: location?.lon,
  });

  if (!response.available || !response.weather) {
    return {
      weather: null,
      summary: response.reason || 'Weather data is currently unavailable.',
      needsLocation: Boolean(response.needsLocation),
      warning: response.reason,
    };
  }

  const w = response.weather;
  const summary = `Current weather in ${w.location}: ${w.condition}, ${w.temperatureC}°C (feels like ${w.feelsLikeC}°C), humidity ${w.humidityPercent}%, wind ${w.windKmh} km/h.`;

  return {
    weather: w,
    summary,
    needsLocation: false,
    warning: null,
  };
}
