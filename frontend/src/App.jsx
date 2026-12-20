import { useState, useRef, useCallback } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import { searchQuery } from './services/searchApi';

export default function App() {
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchData, setSearchData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const searchInputRef = useRef(null);
  const abortControllerRef = useRef(null);

  const executeSearch = useCallback(async (cleanQuery, category) => {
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
  }, []);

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
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-light-surface">
      <Header onLogoClick={handleResetHome} />
      <HomePage
        query={query}
        submittedQuery={submittedQuery}
        activeCategory={activeCategory}
        searchData={searchData}
        isLoading={isLoading}
        errorMessage={errorMessage}
        statusMessage={statusMessage}
        searchInputRef={searchInputRef}
        onQueryChange={setQuery}
        onSearch={handleSearch}
        onSelectCategory={handleSelectCategory}
        onRetry={handleRetry}
        onResetHome={handleResetHome}
      />
      <Footer />
    </div>
  );
}
