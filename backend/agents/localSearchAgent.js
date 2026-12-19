import { searchLocalPlaces } from '../services/placesService.js';

/**
 * Local Search Agent: finds nearby businesses/places using coordinates or city input.
 */
export async function runLocalSearchAgent({ query, extractedCity, location }) {
  const response = await searchLocalPlaces({
    query,
    city: location?.city || extractedCity,
    lat: location?.lat,
    lon: location?.lon,
  });

  return {
    places: response.places,
    needsLocation: Boolean(response.needsLocation),
    warning: response.available ? null : response.reason,
  };
}
