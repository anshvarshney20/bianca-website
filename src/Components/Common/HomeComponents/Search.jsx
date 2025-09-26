import React, { useEffect, useState } from 'react'
import { callMiddleWare } from '../../httpServices/webHttpServices';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const Search = ({ setShowMenu, setShowProfile }) => {
    const [showSearch, setShowSearch] = useState(false);
    const [openFilters, setOpenFilters] = useState({});
    const [loadingPopular, setLoadingPopular] = useState(true);

    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [searchSuggestions, setSearchSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);
    const [loading, setLoading] = useState(false);
    const [loadingSuggestions, setLoadingSuggestions] = useState(false);
    const [popularProducts, setPopularProducts] = useState([]);
    const [searchHistory, setSearchHistory] = useState([]);

    const toggleSearch = () => {
        setShowSearch(true);
        setShowMenu(false);
        setShowProfile(false);
    };

    const closeSearch = () => {
        setShowSearch(false);
        setSearchQuery("");
        setSearchResults([]);
        setSearchSuggestions([]);
        setShowSuggestions('');
        setActiveSuggestionIndex(-1);
    };

    const toggleFilter = (id) => {
        setOpenFilters((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    useEffect(() => {
        const delayDebounce = setTimeout(() => {
            if (searchQuery.trim() !== "") {
                // Get search suggestions for queries with 1+ characters
                if (searchQuery.length >= 1) {
                    getSearchSuggestions(searchQuery);
                }
                // Get full search results for longer queries
                if (searchQuery.length >= 3) {
                    searchProduct(searchQuery);
                }
            } else {
                setSearchResults([]);
                setSearchSuggestions([]);
                setShowSuggestions(false);
            }
        }, 300); // Reduced debounce time for faster response

        return () => clearTimeout(delayDebounce);
    }, [searchQuery]);

    const searchProduct = async (query) => {
        try {
            setLoading(true);
            const payload = { search: query, page: 1, pageSize: 20 };
            const response = await callMiddleWare({
                method: "PATCH",
                endpoint: "products/getProducts",
                data: payload,
            });

            if (response?.results?.products) {
                setSearchResults(response.results.products);
            } else {
                setSearchResults([]);
            }
        } catch (error) {
            console.error("Search error:", error);
            setSearchResults([]);
            toast.error("Failed to search products");
        } finally {
            setLoading(false);
        }
    };

    const getSearchSuggestions = async (query) => {
        try {
            setLoadingSuggestions(true);
            const payload = { search: query };
            const response = await callMiddleWare({
                method: "PATCH",
                endpoint: "products/getSearchSuggestions",
                data: payload,
            });

            if (response?.results?.suggestions || response?.results?.products) {
                const suggestions = response.results.suggestions || response.results.products || [];
                setSearchSuggestions(suggestions);
                setShowSuggestions(suggestions.length > 0);
            } else {
                setSearchSuggestions([]);
                setShowSuggestions(false);
            }
        } catch (error) {
            console.error("Search suggestions error:", error);
            setSearchSuggestions([]);
            setShowSuggestions(false);
        } finally {
            setLoadingSuggestions(false);
        }
    };

    const getPopularProducts = async () => {
        try {
            setLoadingPopular(true);
            const response = await callMiddleWare({
                method: "PATCH",
                endpoint: "products/getbestSellingProducts",
                data: { page: 1, pageSize: 20 }
            });

            setPopularProducts(response?.results?.products || []);
        } catch (error) {
            console.error("Error fetching popular products:", error);
            setPopularProducts([]);
            toast.error("Failed to load popular products");
        } finally {
            setLoadingPopular(false);
        }
    };

    const getRecentSearchHistory = async () => {
        try {
            const response = await callMiddleWare({
                method: "GET",
                endpoint: "products/getSearchHistory",
            });

            setSearchHistory(response?.results?.history || []);
        } catch (error) {
            console.error("Error fetching search history:", error);
            setSearchHistory([]);
        }
    };

    const handleSuggestionClick = (suggestion) => {
        const suggestionText = typeof suggestion === 'string' ? suggestion : (suggestion.name_en || suggestion.text || suggestion);
        setSearchQuery(suggestionText);
        setShowSuggestions(false);
        setActiveSuggestionIndex(-1);
        // Trigger search immediately when suggestion is clicked
        searchProduct(suggestionText);
    };

    const handleInputKeyDown = (e) => {
        if (!showSuggestions || searchSuggestions.length === 0) return;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setActiveSuggestionIndex(prev =>
                    prev < searchSuggestions.length - 1 ? prev + 1 : 0
                );
                break;
            case 'ArrowUp':
                e.preventDefault();
                setActiveSuggestionIndex(prev =>
                    prev > 0 ? prev - 1 : searchSuggestions.length - 1
                );
                break;
            case 'Enter':
                e.preventDefault();
                if (activeSuggestionIndex >= 0) {
                    handleSuggestionClick(searchSuggestions[activeSuggestionIndex]);
                }
                break;
            case 'Escape':
                setShowSuggestions(false);
                setActiveSuggestionIndex(-1);
                break;
        }
    };

    const clearSearchHistory = async () => {
        try {
            await callMiddleWare({
                method: "GET",
                endpoint: "products/clearSearchHistory",
            });
            setSearchHistory([]);
            toast.success("Search history cleared");
        } catch (error) {
            console.error("Error clearing search history:", error);
            toast.error("Failed to clear search history");
        }
    };

    useEffect(() => {
        getPopularProducts();
        getRecentSearchHistory();
    }, []);

    // Skeleton loader components
    const ProductSkeleton = () => (
        <div className="col-lg-3 col-md-6 mb-3">
            <div className="searchproduct">
                <div className="searchproductimgg skeleton-box" style={{ height: '200px' }}></div>
                <div className="searchproductname skeleton-box" style={{ height: '20px', marginTop: '10px' }}></div>
            </div>
        </div>
    );

    const SuggestionSkeleton = () => (
        <div className="suggestion-item skeleton-box" style={{ height: '20px', margin: '5px 0' }}></div>
    );

    return (
        <>
            <div className="col-md-6 searchcol">
                <div className="searchmain">
                    <form onSubmit={(e) => e.preventDefault()}>
                        <div className="headersearchinput" style={{ position: 'relative' }}>
                            <input
                                type="text"
                                className="form-control"
                                onFocus={toggleSearch}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={handleInputKeyDown}
                                placeholder="Search for products, brands and more"
                                autoComplete="off"
                            />

                            {/* IntelliSense Suggestions Dropdown */}
                            {/* {showSuggestions && searchSuggestions.length > 0 && showSearch && (
                <div className="search-suggestions-dropdown" style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  backgroundColor: 'white',
                  border: '1px solid #ddd',
                  borderTop: 'none',
                  borderRadius: '0 0 8px 8px',
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                  zIndex: 1000,
                  maxHeight: '300px',
                  overflowY: 'auto'
                }}>
                  {loadingSuggestions ? (
                    <div style={{ padding: '12px 16px', color: '#666' }}>
                      <i className="fas fa-spinner fa-spin"></i> Loading suggestions...
                    </div>
                  ) : (
                    searchSuggestions.map((suggestion, index) => {
                      const suggestionText = typeof suggestion === 'string' 
                        ? suggestion 
                        : (suggestion.name_en || suggestion.text || suggestion.title || 'Unknown');
                      
                      return (
                        <div
                          key={index}
                          className={`search-suggestion-item ${index === activeSuggestionIndex ? 'active' : ''}`}
                          style={{
                            padding: '12px 16px',
                            cursor: 'pointer',
                            borderBottom: index < searchSuggestions.length - 1 ? '1px solid #f0f0f0' : 'none',
                            backgroundColor: index === activeSuggestionIndex ? '#f8f9fa' : 'white',
                            display: 'flex',
                            alignItems: 'center',
                            transition: 'background-color 0.2s'
                          }}
                          onClick={() => handleSuggestionClick(suggestion)}
                          onMouseEnter={() => setActiveSuggestionIndex(index)}
                        >
                          <i className="fas fa-search" style={{ marginRight: '12px', color: '#666', fontSize: '14px' }}></i>
                          <span style={{ fontSize: '14px', color: '#333' }}>
                            {suggestionText}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              )} */}
                        </div>
                    </form>

                    <div className={`showsearchbox ${showSearch ? "active" : ""}`}>
                        <div className="container">
                            <div className="searchtop">
                                <input
                                    type="text"
                                    className="form-control"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    onKeyDown={handleInputKeyDown}
                                    placeholder="What are you looking for?"
                                    autoComplete="off"
                                    style={{ position: 'relative' }}
                                />
                                <a onClick={closeSearch} style={{ cursor: 'pointer' }}>Cancel</a>

                                {/* IntelliSense Suggestions Dropdown for search modal */}
                                {showSuggestions && searchSuggestions.length > 0 && (
                                    <div className="search-suggestions-dropdown-modal" style={{
                                        position: 'absolute',
                                        top: '56px',
                                        left: '2px',
                                        right: '80px',
                                        backgroundColor: 'white',
                                        border: '1px solid #ddd',
                                        borderRadius: '0px',
                                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                                        zIndex: 1001,
                                        maxHeight: '250px',
                                        overflowY: 'auto'
                                    }}>
                                        {loadingSuggestions ? (
                                            <div style={{ padding: '12px 16px', color: '#666' }}>
                                                <i className="fas fa-spinner fa-spin"></i> Loading suggestions...
                                            </div>
                                        ) : (
                                            searchSuggestions.slice(0, 8).map((suggestion, index) => {
                                                const suggestionText = typeof suggestion === 'string'
                                                    ? suggestion
                                                    : (suggestion.name_en || suggestion.text || suggestion.title || 'Unknown');

                                                return (
                                                    <div
                                                        key={index}
                                                        className={`search-suggestion-item ${index === activeSuggestionIndex ? 'active' : ''}`}
                                                        style={{
                                                            padding: '10px 16px',
                                                            cursor: 'pointer',
                                                            borderBottom: index < Math.min(searchSuggestions.length, 8) - 1 ? '1px solid #f0f0f0' : 'none',
                                                            backgroundColor: index === activeSuggestionIndex ? '#f8f9fa' : 'white',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            transition: 'background-color 0.2s'
                                                        }}
                                                        onClick={() => handleSuggestionClick(suggestion)}
                                                        onMouseEnter={() => setActiveSuggestionIndex(index)}
                                                    >
                                                        <i className="fas fa-search" style={{ marginRight: '12px', color: '#666', fontSize: '13px' }}></i>
                                                        <span style={{ fontSize: '13px', color: '#333' }}>
                                                            {suggestionText}
                                                        </span>
                                                    </div>
                                                );
                                            })
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="row py-4">
                                <div className="col-md-4 mb-md-0 mb-4">
                                    <div className="searchcategory">
                                        <div className="d-flex justify-content-between align-items-center">
                                            <h2>Your Recent Searches</h2>
                                            {searchHistory.length > 0 && (
                                                <button
                                                    className="btn btn-sm btn-outline-secondary"
                                                    onClick={clearSearchHistory}
                                                    style={{ fontSize: '12px' }}
                                                >
                                                    Clear
                                                </button>
                                            )}
                                        </div>

                                        {loadingPopular ? (
                                            <div>
                                                {[...Array(5)].map((_, index) => (
                                                    <SuggestionSkeleton key={index} />
                                                ))}
                                            </div>
                                        ) : (
                                            <ul>
                                                {searchHistory.slice(0, 9).map((item, index) => (
                                                    <li key={index}>
                                                        <a
                                                            href="#"
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                handleSuggestionClick(item.search);
                                                            }}
                                                        >
                                                            {item?.search}
                                                        </a>
                                                    </li>
                                                ))}
                                                {searchHistory.length === 0 && (
                                                    <li className="text-muted">No recent searches</li>
                                                )}
                                            </ul>
                                        )}
                                    </div>
                                </div>

                                <div className="col-md-8">
                                    <div className="row">
                                        <div className="col-md-12 mb-3 d-flex align-items-center justify-content-between">
                                            <div className="searchhead">
                                                {searchQuery ? "Search Results" : "Popular Products"}
                                            </div>
                                            <a className="viewall" href="#">View All</a>
                                        </div>

                                        <div className="col-md-12">
                                            <div className="row">
                                                {/* Show skeleton loading when loading */}
                                                {(loadingPopular && !searchQuery) || (loading && searchQuery) ? (
                                                    <>
                                                        {[...Array(4)].map((_, index) => (
                                                            <ProductSkeleton key={index} />
                                                        ))}
                                                    </>
                                                ) : (
                                                    <>
                                                        {/* Show search results when searching, otherwise show popular products */}
                                                        {(searchQuery ? searchResults : popularProducts).map((item) => (
                                                            <div
                                                                key={item._id}
                                                                className="col-lg-3 col-md-6 mb-3"
                                                            >
                                                                <Link
                                                                    className="searchproduct"
                                                                    to={`/product/${item._id}`}
                                                                    onClick={closeSearch}
                                                                >
                                                                    <div className="searchproductimgg">
                                                                        <img
                                                                            src={item?.images?.[0]?.url || "/assets/img/noimage.png"}
                                                                            alt={item.name_en}
                                                                            onError={(e) => {
                                                                                e.target.src = "/assets/img/noimage.png";
                                                                            }}
                                                                        />
                                                                    </div>
                                                                    <div className="searchproductname">
                                                                        {item?.name_en}
                                                                    </div>
                                                                </Link>
                                                            </div>
                                                        ))}

                                                        {/* Show empty state if no results */}
                                                        {(searchQuery ? searchResults : popularProducts).length === 0 && (
                                                            <div className="col-md-12 text-center">
                                                                <p className="text-muted">
                                                                    {searchQuery ? "No products found" : "No popular products available"}
                                                                </p>
                                                            </div>
                                                        )}
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Search