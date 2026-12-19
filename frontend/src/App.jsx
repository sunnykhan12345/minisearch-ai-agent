import { useState, useRef, useCallback } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import { searchQuery } from './services/searchApi';

export default function App() {
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [userLocation, setUserLocation] = useState(null);
  const [locationError, setLocationError] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [searchData, setSearchData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const searchInputRef = useRef(null);
  const abortControllerRef = useRef(null);

  const executeSearch = useCallback(
    async (cleanQuery, category, locationOverride = userLocation) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsLoading(true);
      setErrorMessage('');

      try {
        const data = await searchQuery({
          query: cleanQuery,
          category,
          location: locationOverride,
          signal: controller.signal,
        });
        setSearchData(data);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setSearchData(null);
        setErrorMessage(
          err.message ||
            'Make sure the Express backend is running on http://localhost:5000.'
        );
      } finally {
        if (abortControllerRef.current === controller) {
          setIsLoading(false);
        }
      }
    },
    [userLocation]
  );

  const handleSearch = (rawQuery) => {
    const cleanQuery = (rawQuery ?? query).trim();
    if (!cleanQuery) {
      setStatusMessage('Please enter a question before searching.');
      searchInputRef.current?.focus();
      return;
    }
    setQuery(cleanQuery);
    setSubmittedQuery(cleanQuery);
    setStatusMessage('');
    executeSearch(cleanQuery, activeCategory);
  };

  const handleSelectCategory = (category) => {
    setActiveCategory(category);
    if (submittedQuery) {
      executeSearch(submittedQuery, category);
    }
  };

  const handleCitySubmit = (city) => {
    const cleanCity = city.trim();
    if (!cleanCity) return;
    const nextLocation = { city: cleanCity };
    setUserLocation(nextLocation);
    setLocationError('');
    if (submittedQuery) {
      executeSearch(submittedQuery, activeCategory, nextLocation);
    }
  };

  const handleRequestBrowserLocation = () => {
    if (!navigator.geolocation) {
      setLocationError(
        'Geolocation is not supported by your browser. Please enter a city name below.'
      );
      return;
    }

    setIsLocating(true);
    setLocationError('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const nextLocation = {
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        };
        setIsLocating(false);
        setUserLocation(nextLocation);
        if (submittedQuery) {
          executeSearch(submittedQuery, activeCategory, nextLocation);
        }
      },
      (err) => {
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocationError(
            'Location permission was denied. Enter your city manually below instead.'
          );
        } else {
          setLocationError(
            'Could not determine your location. Please enter your city manually below.'
          );
        }
      },
      { timeout: 10000 }
    );
  };

  const handleRetry = () => {
    if (submittedQuery) {
      executeSearch(submittedQuery, activeCategory);
    }
  };

  const handleResetHome = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setQuery('');
    setSubmittedQuery('');
    setActiveCategory('All');
    setSearchData(null);
    setIsLoading(false);
    setErrorMessage('');
    setStatusMessage('');
    setLocationError('');
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-light-surface">
      <Header onLogoClick={handleResetHome} />
      <HomePage
        query={query}
        submittedQuery={submittedQuery}
        activeCategory={activeCategory}
        userLocation={userLocation}
        locationError={locationError}
        isLocating={isLocating}
        searchData={searchData}
        isLoading={isLoading}
        errorMessage={errorMessage}
        statusMessage={statusMessage}
        searchInputRef={searchInputRef}
        onQueryChange={setQuery}
        onSearch={handleSearch}
        onSelectCategory={handleSelectCategory}
        onCitySubmit={handleCitySubmit}
        onRequestBrowserLocation={handleRequestBrowserLocation}
        onRetry={handleRetry}
        onResetHome={handleResetHome}
      />
      <Footer />
    </div>
  );
}
