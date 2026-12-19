const WMO_CODES = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Foggy',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  71: 'Slight snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  80: 'Slight rain showers',
  81: 'Moderate rain showers',
  82: 'Violent rain showers',
  95: 'Thunderstorm',
};

/**
 * Retrieves current weather and a 3-day forecast from Open-Meteo (no API key needed).
 */
export async function fetchWeather({ city, lat, lon }) {
  try {
    let latitude = lat;
    let longitude = lon;
    let resolvedName = city || 'Your Location';
    let country = '';

    if (latitude == null || longitude == null) {
      if (!city?.trim()) {
        return {
          available: false,
          weather: null,
          needsLocation: true,
          reason: 'Please include a city name (for example, "Weather in Islamabad").',
        };
      }

      const geoUrl = new URL('https://geocoding-api.open-meteo.com/v1/search');
      geoUrl.searchParams.set('name', city.trim());
      geoUrl.searchParams.set('count', '1');
      geoUrl.searchParams.set('language', 'en');
      geoUrl.searchParams.set('format', 'json');

      const geoRes = await fetch(geoUrl);
      const geoData = await geoRes.json().catch(() => ({}));
      const match = geoData.results?.[0];

      if (!geoRes.ok || !match) {
        return {
          available: false,
          weather: null,
          needsLocation: false,
          reason: `Could not find coordinates for "${city}".`,
        };
      }

      latitude = match.latitude;
      longitude = match.longitude;
      resolvedName = match.name;
      country = match.country || '';
    }

    const forecastUrl = new URL('https://api.open-meteo.com/v1/forecast');
    forecastUrl.searchParams.set('latitude', String(latitude));
    forecastUrl.searchParams.set('longitude', String(longitude));
    forecastUrl.searchParams.set(
      'current',
      'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m'
    );
    forecastUrl.searchParams.set(
      'daily',
      'weather_code,temperature_2m_max,temperature_2m_min'
    );
    forecastUrl.searchParams.set('timezone', 'auto');
    forecastUrl.searchParams.set('forecast_days', '3');

    const weatherRes = await fetch(forecastUrl);
    const weatherData = await weatherRes.json().catch(() => ({}));

    if (!weatherRes.ok || !weatherData.current) {
      return {
        available: false,
        weather: null,
        needsLocation: false,
        reason: 'Open-Meteo forecast service did not return weather data.',
      };
    }

    const current = weatherData.current;
    const daily = weatherData.daily;

    const forecast = (daily?.time || []).map((date, idx) => ({
      date,
      condition: WMO_CODES[daily.weather_code?.[idx]] || 'Variable',
      tempMax: daily.temperature_2m_max?.[idx],
      tempMin: daily.temperature_2m_min?.[idx],
    }));

    return {
      available: true,
      needsLocation: false,
      reason: null,
      weather: {
        location: country ? `${resolvedName}, ${country}` : resolvedName,
        temperatureC: current.temperature_2m,
        feelsLikeC: current.apparent_temperature,
        humidityPercent: current.relative_humidity_2m,
        windKmh: current.wind_speed_10m,
        condition: WMO_CODES[current.weather_code] || 'Current conditions',
        forecast,
        sourceUrl: 'https://open-meteo.com/',
      },
    };
  } catch (err) {
    return {
      available: false,
      weather: null,
      needsLocation: false,
      reason: `Weather request failed: ${err.message}`,
    };
  }
}
