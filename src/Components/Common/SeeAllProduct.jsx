import React, { useCallback, useEffect, useState } from "react";
import Header from "./HomeComponents/Header";
import Footer from "./HomeComponents/Footer";
import { useLocation, useParams, useSearchParams } from "react-router-dom";
import { callMiddleWare } from "../httpServices/webHttpServices";
import Products from "../Pages/Products/Products";
import { t } from "i18next";

const BASE_URL = process.env.REACT_APP_BASE_URL || "";

const SeeAllProduct = () => {
  const { name } = useParams();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Get designerData from location.state or sessionStorage with proper error handling
  const [designerData, setDesignerData] = useState(() => {
    // First try to get from location state (when navigating)
    if (location?.state?.desginerData) {
      try {
        sessionStorage.setItem('designerData', JSON.stringify(location.state.desginerData));
        return location.state.desginerData;
      } catch (error) {
        console.error("Error saving to sessionStorage:", error);
        return location.state.desginerData;
      }
    }
    
    // If no location state (after refresh), try to get from sessionStorage
    try {
      const storedData = sessionStorage.getItem('designerData');
      return storedData ? JSON.parse(storedData) : null;
    } catch (error) {
      console.error("Error reading from sessionStorage:", error);
      return null;
    }
  });

  const [selectedSort, setSelectedSort] = useState("");
  const [products, setNewProducts] = useState([]);
  const [attributesData, setAttributesData] = useState([]);
  const [attributeValues, setAttributeValues] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expandedFilters, setExpandedFilters] = useState({});
  const [showFilterModal, setShowFilterModal] = useState(false);
  const isMobile = window.innerWidth <= 768;

  // Clear storage when component unmounts
  useEffect(() => {
    return () => {
      try {
        sessionStorage.removeItem('designerData');
      } catch (error) {
        console.error("Error clearing sessionStorage:", error);
      }
    };
  }, []);

  // Get category name from pathname and find category ID
  const getCategoryInfo = () => {
    const pathname = location?.pathname || "";
    
    if (pathname.startsWith('/category/')) {
      const categorySlug = pathname.split('/')[2]; // Get the part after /category/
      
      // Map slugs to display names
      const categoryMap = {
        'accessories': 'Accessories',
        'bridal': 'Bridal', 
        'casual': 'CASUAL',
        'evening': 'Evening',
        'ready-to-wear': 'Ready To Wear',
      };
      
      const displayName = categoryMap[categorySlug] || 
                         categorySlug?.charAt(0)?.toUpperCase() + categorySlug?.slice(1) || "Category";
      
      return {
        displayName,
        slug: categorySlug,
        isCategoryPage: true
      };
    }
    
    // If it's a designer page and we have designer data
    if (designerData) {
      return {
        displayName: designerData.name || name || "Designer Products",
        slug: null,
        isCategoryPage: false,
        isDesignerPage: true
      };
    }
    
    return {
      displayName: name || "All Products",
      slug: null,
      isCategoryPage: false,
      isDesignerPage: false
    };
  };

  const categoryInfo = getCategoryInfo();

  // Find category ID from attribute values
  const getCategoryId = () => {
    if (!categoryInfo.slug || !attributeValues.Category) return null;
    
    const category = attributeValues.Category.find(
      cat => cat.name_en?.toLowerCase() === categoryInfo.displayName?.toLowerCase()
    );
    
    return category?._id || null;
  };

  const categoryId = getCategoryId();

  const SORT_BY_OPTIONS = [
    { id: 1, name: "New Arrivals" },
    { id: 2, name: "Name (A-Z)" },
    { id: 3, name: "Name (Z-A)" },
    { id: 4, name: "Price: Low to High" },
    { id: 5, name: "Price: High to Low" },
  ];

  const [selectedFilters, setSelectedFilters] = useState(() => {
    const params = [];
    searchParams.forEach((value, key) => {
      if (key.startsWith("filter_")) {
        const attributeId = key.replace("filter_", "");
        value.split(",").forEach((valueId) => {
          if (valueId) params.push({ attributeId, valueId });
        });
      }
    });
    return params;
  });

  // Auto-select category filter when on category page (only once on mount)
  useEffect(() => {
    if (categoryId && categoryInfo.isCategoryPage) {
      // Check if category is already selected
      const isCategorySelected = selectedFilters.some(
        filter => filter.attributeId === "Category" && filter.valueId === categoryId
      );

      if (!isCategorySelected) {
        // Remove any existing category filters and add the current one
        const otherFilters = selectedFilters.filter(
          filter => filter.attributeId !== "Category"
        );
        setSelectedFilters([...otherFilters, { attributeId: "Category", valueId: categoryId }]);
      }
    }
  }, [categoryId, categoryInfo.isCategoryPage]); // Removed selectedFilters from dependencies

  const toggleFilter = (attributeId) => {
    setExpandedFilters((prev) => ({
      ...prev,
      [attributeId]: !prev[attributeId],
    }));
  };

  useEffect(() => {
    if (attributesData.length > 0) {
      const initialExpanded = {};
      attributesData.forEach((attr) => {
        initialExpanded[attr._id] = true;
      });
      setExpandedFilters(initialExpanded);
    }
  }, [attributesData]);

useEffect(() => {
  const newParams = new URLSearchParams();
  const filtersByAttr = {};

  selectedFilters.forEach((filter) => {
    if (!filtersByAttr[filter.attributeId]) filtersByAttr[filter.attributeId] = [];
    filtersByAttr[filter.attributeId].push(filter.valueId);
  });

  Object.entries(filtersByAttr).forEach(([id, values]) => {
    newParams.set(`filter_${id}`, values.join(","));
  });

  // If no filters are selected, clear the search params entirely
  if (selectedFilters.length === 0) {
    setSearchParams({}, { replace: true });
  } else {
    setSearchParams(newParams, { replace: true });
  }
}, [selectedFilters, setSearchParams]);
  const handleFilterChange = (attributeId, valueId, isChecked) => {
    setSelectedFilters((prev) =>
      isChecked
        ? [...prev, { attributeId, valueId }]
        : prev.filter((f) => !(f.attributeId === attributeId && f.valueId === valueId))
    );
  };

  const isFilterSelected = (attributeId, valueId) =>
    selectedFilters.some((f) => f.attributeId === attributeId && f.valueId === valueId);

  const getSeeAllProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await callMiddleWare({
        method: "PATCH",
        endpoint: "products/getProducts",
        data: {
          search: "",
          page: 1,
          pageSize: 10,
          filterIds: selectedFilters,
          sortBy: selectedSort,
        },
      });
      setNewProducts(response?.results?.products || []);
    } catch (err) {
      setError(err?.message);
    } finally {
      setLoading(false);
    }
  }, [selectedSort, selectedFilters]);

  const getAttributes = async () => {
    try {
      const response = await callMiddleWare({
        method: "PATCH",
        endpoint: "products/getAttributes",
      });
      const attrs = response?.results?.attributes || [];
      setAttributesData(attrs);
      
      // Get values for all attributes including Category
      attrs.forEach((attr) => getValues(attr._id));
    } catch (err) {
      console.error(err?.message);
    }
  };

  const getValues = async (attributeId) => {
    try {
      const response = await callMiddleWare({
        method: "PATCH",
        endpoint: "products/getValues",
        data: { attributeIds: [attributeId], type: attributeId },
      });
      setAttributeValues((prev) => ({
        ...prev,
        [attributeId]: response?.results?.values || [],
      }));
    } catch (err) {
      console.error(err?.message);
    }
  };

  useEffect(() => {
    getAttributes();
  }, []);

  useEffect(() => {
    getSeeAllProducts();
  }, [getSeeAllProducts]);

  // Clear all filters function
  const clearAllFilters = () => {
    if (categoryInfo.isCategoryPage && categoryId) {
      // If on category page, keep only the category filter
      setSelectedFilters([{ attributeId: "Category", valueId: categoryId }]);
    } else {
      // If not on category page, clear all filters
      setSelectedFilters([]);
    }
  };

  // Reset to category-only filters
  const resetToCategoryOnly = () => {
    if (categoryInfo.isCategoryPage && categoryId) {
      setSelectedFilters([{ attributeId: "Category", valueId: categoryId }]);
    }
  };

  return (
    <>
      <Header />

      {designerData && (
        <div className="designerbanner">
          <div className="designerimg">
            <img
              src={
                designerData?.cover_image
                  ? `${BASE_URL}${designerData.cover_image}`
                  : "/images/default-cover.jpg"
              }
              alt="Cover"
              onError={(e) => {
                e.target.src = "/images/default-cover.jpg";
              }}
            />
          </div>
          <div className="designerlogo">
            <img
              src={
                designerData?.logo
                  ? `${BASE_URL}${designerData.logo}`
                  : "/images/default-logo.png"
              }
              alt="Logo"
              style={{ borderRadius: "50%" }}
              onError={(e) => {
                e.target.src = "/images/default-logo.png";
              }}
            />
          </div>
        </div>
      )}

      <div className="productpage padding pt-md-4 pt-0">
        <div className="container">
          <div className="row">
            {/* Top Bar */}
            <div className="col-md-12 mb-4">
              <div className="row align-items-center productpagetop">
                <div className="col-md-12 mb-4">
                  <div className="productpagehead d-flex align-items-center justify-content-between">
                    <div>
                      <h2>{categoryInfo.displayName}</h2>
                      <span>{products?.length || 0} Items</span>
                    </div>
                    {/* Optional: Uncomment if you want to show filter controls */}
                    {/* <div>
                      {selectedFilters.length > 0 && (
                        <>
                          <button 
                            className="btn btn-outline-secondary btn-sm me-2"
                            onClick={clearAllFilters}
                          >
                            Clear All Filters
                          </button>
                          {categoryInfo.isCategoryPage && categoryId && (
                            <button 
                              className="btn btn-outline-primary btn-sm"
                              onClick={resetToCategoryOnly}
                            >
                              Show Only {categoryInfo.displayName}
                            </button>
                          )}
                        </>
                      )}
                    </div> */}
                  </div>
                </div>
                {
                  isMobile ? (
                   null
                  ):(
                    <>
                    <div className="col-md-6 col-3"> <div className="filtermainhead">Filter</div> </div>
                    </>
                  )}
                {/* Mobile filter trigger */}
                <div className="col-6 d-md-none">
                  <button
                    className="btn btn-outline-dark w-100"
                    onClick={() => setShowFilterModal(true)}
                  >
                    Apply Filters
                  </button>
                </div>

                <div className="col-md-6 col-6 text-end">
                  <div className="sortby">
                    <span>Sort By:</span>
                    <select
                      id="sort"
                      className="sort-select form-select"
                      value={selectedSort}
                      onChange={(e) => setSelectedSort(e.target.value)}
                    >
                      <option value="">Recommended</option>
                      {SORT_BY_OPTIONS.map((option) => (
                        <option key={option.id} value={option.id}>
                          {option.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Filters + Products */}
            <div className="col-md-12 px-md-0">
              <div className="row">
                {/* Sidebar Filters (visible on desktop) */}
                <div className="col-md-3 d-none d-md-block filtercol">
                  <div className="filterpart">
                    {attributesData?.map((attr) => (
                      <div
                        className={`filterbox ${expandedFilters[attr._id] ? "active" : ""}`}
                        key={attr._id}
                      >
                        <div
                          className="fiterboxhead"
                          onClick={() => toggleFilter(attr._id)}
                          style={{ cursor: "pointer" }}
                        >
                          {attr?.name_en}
                          <span className="filter-toggle-icon">
                            {expandedFilters[attr._id] ? "−" : "+"}
                          </span>
                        </div>
                        <div className="filterboxinner">
                          <div className="row">
                            {attributeValues[attr._id]?.map((val) => (
                              <div
                                className="col-md-12 d-flex justify-content-between mb-3"
                                key={val._id}
                              >
                                <label className="custom-checkbox">
                                  <input
                                    type="checkbox"
                                    checked={isFilterSelected(attr._id, val._id)}
                                    onChange={(e) =>
                                      handleFilterChange(
                                        attr._id,
                                        val._id,
                                        e.target.checked
                                      )
                                    }
                                  />
                                  <span className="checkmark" />
                                  {val?.name_en || val?.value}
                                </label>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Products */}
                <div className="col-md-9 productcol">
                  <div className="row">
                    <Products products={products} loading={loading} classType={"col-small"} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Filter Modal */}
      {showFilterModal && (
        <div className="mobile-filter-overlay">
          <div className="mobile-filter-content">
            <div className="mobile-filter-header d-flex justify-content-between align-items-center mb-3">
              <h5>Filters</h5>
              <button 
                className="btn-close position-relative" 
                style={{top:'0px'}} 
                onClick={() => setShowFilterModal(false)}
                aria-label="Close"
              ></button>
            </div>
          
            <div className="mobile-filter-body">
              {attributesData?.map((attr) => (
                <div key={attr._id} className="mb-3">
                  <h6>{attr?.name_en}</h6>
                  {attributeValues[attr._id]?.map((val) => (
                    <label key={val._id} className="d-block mb-2">
                      <input
                        type="checkbox"
                        checked={isFilterSelected(attr._id, val._id)}
                        onChange={(e) =>
                          handleFilterChange(attr._id, val._id, e.target.checked)
                        }
                      />{" "}
                      {val?.name_en || val?.value}
                    </label>
                  ))}
                </div>
              ))}
            </div>
            <div className="text-center mt-3">
              <button
                className="btn btn-dark w-100 rounded-pill"
                onClick={() => setShowFilterModal(false)}
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />

      {/* Inline Styles for Modal */}
      <style>{`
        .mobile-filter-overlay {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(0, 0, 0, 0.6);
          z-index: 9999;
          display: flex;
          justify-content: center;
          align-items: flex-end;
        }
        .mobile-filter-content {
          background: #fff;
          width: 100%;
          max-height: 85%;
          overflow-y: auto;
          border-radius: 20px 20px 0 0;
          padding: 20px;
          animation: slideUp 0.3s ease-out;
        }
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
      `}</style>
    </>
  );
};

export default SeeAllProduct;