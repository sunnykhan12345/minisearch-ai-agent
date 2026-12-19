/**
 * Searches nearby businesses/places using Google Places API (New).
 * Requires GOOGLE_PLACES_API_KEY and either coordinates (lat/lon) or a city/location string.
 */
export async function searchLocalPlaces({ query, city, lat, lon, maxResults = 5 }) {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY?.trim();
  const hasCoords = lat != null && lon != null;
  const hasCity = Boolean(city?.trim());

  if (!hasCoords && !hasCity && /\bnear me\b|\bnearby\b|\baround me\b/i.test(query)) {
    return {
      available: false,
      needsLocation: true,
      places: [],
      reason:
        'Location permission or a city name is needed to search places near you.',
    };
  }

  if (!apiKey) {
    return {
      available: false,
      needsLocation: false,
      places: [],
      reason: 'Google Places map results are not enabled yet; showing web search results instead.',
    };
  }

  const textQuery = hasCity && !query.toLowerCase().includes(city.toLowerCase())
    ? `${query.replace(/\bnear me\b/gi, '').trim()} in ${city.trim()}`
    : query;

  const body = {
    textQuery,
    maxResultCount: maxResults,
  };

  if (hasCoords) {
    body.locationBias = {
      circle: {
        center: { latitude: Number(lat), longitude: Number(lon) },
        radius: 5000.0,
      },
    };
  }

  try {
    const response = await fetch(
      'https://places.googleapis.com/v1/places:searchText',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask':
            'places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount,places.googleMapsUri,places.primaryTypeDisplayName,places.currentOpeningHours.openNow',
        },
        body: JSON.stringify(body),
      }
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        available: false,
        needsLocation: false,
        places: [],
        reason: data.error?.message || `Google Places API error (${response.status}).`,
      };
    }

    const places = (data.places || []).map((place) => ({
      id: place.id,
      name: place.displayName?.text || 'Unnamed place',
      address: place.formattedAddress || '',
      rating: place.rating ?? null,
      reviewCount: place.userRatingCount ?? null,
      category: place.primaryTypeDisplayName?.text || '',
      openNow: place.currentOpeningHours?.openNow ?? null,
      url: place.googleMapsUri || null,
    }));

    return {
      available: true,
      needsLocation: false,
      places,
      reason: null,
    };
  } catch (err) {
    return {
      available: false,
      needsLocation: false,
      places: [],
      reason: `Google Places request failed: ${err.message}`,
    };
  }
}
