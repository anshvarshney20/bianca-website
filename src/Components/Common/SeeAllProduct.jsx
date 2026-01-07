import React, { useCallback, useEffect, useState, useMemo } from "react";
import Header from "./HomeComponents/Header";
import Footer from "./HomeComponents/Footer";
import { useLocation, useParams, useSearchParams } from "react-router-dom";
import { callMiddleWare } from "../httpServices/webHttpServices";
import Products from "../Pages/Products/Products";
import Chatbot from "./HomeComponents/ChatBot";

// Skeleton Components
const FilterSkeleton = () => (
  <div className="filterpart">
    {[1, 2, 3, 4].map((i) => (
      <div key={i} className="filterbox mb-3">
        <div className="fiterboxhead skeleton-loader" style={{ height: '40px', marginBottom: '10px' }} />
        <div className="filterboxinner">
          {[1, 2, 3].map((j) => (
            <div key={j} className="skeleton-loader mb-2" style={{ height: '20px', width: '80%' }} />
          ))}
        </div>
      </div>
    ))}
  </div>
);

const DesignerBannerSkeleton = () => (
  <div className="designerbanner">
    <div className="designerimg skeleton-loader" style={{ height: '300px' }} />
    <div className="designerlogo">
      <div className="skeleton-loader" style={{ width: '120px', height: '120px', borderRadius: '50%' }} />
    </div>
  </div>
);

// Constants
const SORT_BY_OPTIONS = [
  { id: 1, name: "New Arrivals" },
  { id: 2, name: "Name (A-Z)" },
  { id: 3, name: "Name (Z-A)" },
  { id: 4, name: "Price: Low to High" },
  { id: 5, name: "Price: High to Low" },
];

const SeeAllProduct = () => {
  const { id } = useParams();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  
  // State management
  const [selectedSort, setSelectedSort] = useState("");
  const [products, setProducts] = useState([]);
  const [attributesData, setAttributesData] = useState([]);
  const [attributeValues, setAttributeValues] = useState({});
  const [loading, setLoading] = useState(false);
  const [filtersLoading, setFiltersLoading] = useState(true);
  const [designerLoading, setDesignerLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expandedFilters, setExpandedFilters] = useState({});
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [categoryName, setCategoryName] = useState("Category");
  const [designerName, setDesignerName] = useState("Designer");
  const [designerData, setDesignerData] = useState(null);
  
  const isMobile = window.innerWidth <= 768;
  const pathname = location?.pathname || "";
  const isDesignerPage = pathname.startsWith('/Designer/');
  const isCategoryPage = pathname.startsWith('/category/');

  // Memoized category info
  const categoryInfo = useMemo(() => {
    if (isCategoryPage && id) {
      return {
        id: id,
        displayName: categoryName,
        isCategoryPage: true,
        isDesignerPage: false
      };
    }
    
    if (isDesignerPage && id) {
      return {
        id: id,
        displayName: designerName || "Designer Products",
        isCategoryPage: false,
        isDesignerPage: true
      };
    }
    
    return {
      displayName: "All Products",
      isCategoryPage: false,
      isDesignerPage: false
    };
  }, [isCategoryPage, isDesignerPage, id, categoryName, designerName]);

  // Initialize filters from URL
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

  // Get current designer ID from filters or URL
  const currentDesignerId = useMemo(() => {
    // First check if there's a designer filter selected
    const designerFilter = selectedFilters.find(f => f.attributeId === "Designer");
    if (designerFilter) {
      return designerFilter.valueId;
    }
    // Fall back to URL id if on designer page
    return isDesignerPage ? id : null;
  }, [selectedFilters, isDesignerPage, id]);

  // Fetch designer/brand details
  const getBrandDetails = useCallback(async (brandId) => {
    if (!brandId) return;
    
    try {
      setDesignerLoading(true);
      const response = await callMiddleWare({
        method: 'GET',
        endpoint: 'products/getBrandDetails',
        id: brandId
      });
      setDesignerData(response?.results?.Brand);
    } catch (error) {
      console.error("Error fetching brand details:", error);
    } finally {
      setDesignerLoading(false);
    }
  }, []);

  // Fetch products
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
      setProducts(response?.results?.products || []);
    } catch (err) {
      setError(err?.message);
    } finally {
      setLoading(false);
    }
  }, [selectedSort, selectedFilters]);

  // Fetch attribute values
  const getValues = useCallback(async (attributeId) => {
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
      console.error("Error fetching values:", err?.message);
    }
  }, []);

  // Fetch attributes
  const getAttributes = useCallback(async () => {
    try {
      setFiltersLoading(true);
      const response = await callMiddleWare({
        method: "PATCH",
        endpoint: "products/getAttributes",
      });
      const attrs = response?.results?.attributes || [];
      setAttributesData(attrs);

      // Fetch values for all attributes
      await Promise.all(attrs.map((attr) => getValues(attr._id)));
      
      // Initialize expanded state
      const initialExpanded = {};
      attrs.forEach((attr) => {
        initialExpanded[attr._id] = true;
      });
      setExpandedFilters(initialExpanded);
    } catch (err) {
      console.error("Error fetching attributes:", err?.message);
    } finally {
      setFiltersLoading(false);
    }
  }, [getValues]);

  // Initial data fetch
  useEffect(() => {
    getAttributes();
  }, [getAttributes]);

  // Fetch designer details when designer ID changes
  useEffect(() => {
    if (currentDesignerId) {
      getBrandDetails(currentDesignerId);
    } else {
      setDesignerData(null);
    }
  }, [currentDesignerId, getBrandDetails]);

  useEffect(() => {
    getSeeAllProducts();
  }, [getSeeAllProducts]);

  // Update category/designer names
  useEffect(() => {
    if (id && attributeValues.Category && isCategoryPage) {
      const category = attributeValues.Category.find(cat => cat._id === id);
      if (category) {
        setCategoryName(category.name_en || category.name || "Category");
      }
    }
  }, [id, attributeValues.Category, isCategoryPage]);

  useEffect(() => {
    if (id && attributeValues.Designer && isDesignerPage) {
      const designer = attributeValues.Designer.find(des => des._id === id);
      if (designer) {
        setDesignerName(designer.name_en || designer.name || "Designer");
      }
    }
  }, [id, attributeValues.Designer, isDesignerPage]);

  // Sync filters with URL
  useEffect(() => {
    const newParams = new URLSearchParams();
    const filtersByAttr = {};

    selectedFilters.forEach((filter) => {
      if (!filtersByAttr[filter.attributeId]) {
        filtersByAttr[filter.attributeId] = [];
      }
      filtersByAttr[filter.attributeId].push(filter.valueId);
    });

    Object.entries(filtersByAttr).forEach(([attrId, values]) => {
      newParams.set(`filter_${attrId}`, values.join(","));
    });

    const currentParamsString = searchParams.toString();
    const newParamsString = newParams.toString();
    
    if (currentParamsString !== newParamsString) {
      setSearchParams(newParams, { replace: true });
    }
  }, [selectedFilters, setSearchParams, searchParams]);

  // Auto-select category filter
  useEffect(() => {
    if (id && attributeValues.Category && isCategoryPage) {
      const categoryExists = attributeValues.Category.some(cat => cat._id === id);
      
      if (categoryExists) {
        const isCategorySelected = selectedFilters.some(
          filter => filter.attributeId === "Category" && filter.valueId === id
        );

        if (!isCategorySelected) {
          setSelectedFilters(prev => [
            ...prev.filter(f => f.attributeId !== "Category"),
            { attributeId: "Category", valueId: id }
          ]);
        }
      }
    }
  }, [id, attributeValues.Category, isCategoryPage]);

  // Auto-select designer filter
  useEffect(() => {
    if (id && attributeValues.Designer && isDesignerPage) {
      const designerExists = attributeValues.Designer.some(des => des._id === id);
      
      if (designerExists) {
        const isDesignerSelected = selectedFilters.some(
          filter => filter.attributeId === "Designer" && filter.valueId === id
        );

        if (!isDesignerSelected) {
          setSelectedFilters(prev => [
            ...prev.filter(f => f.attributeId !== "Designer"),
            { attributeId: "Designer", valueId: id }
          ]);
        }
      }
    }
  }, [id, attributeValues.Designer, isDesignerPage]);

  // Filter handlers
  const toggleFilter = useCallback((attributeId) => {
    setExpandedFilters((prev) => ({
      ...prev,
      [attributeId]: !prev[attributeId],
    }));
  }, []);

  const handleFilterChange = useCallback((attributeId, valueId, isChecked) => {
    setSelectedFilters((prev) =>
      isChecked
        ? [...prev, { attributeId, valueId }]
        : prev.filter((f) => !(f.attributeId === attributeId && f.valueId === valueId))
    );
  }, []);

  const isFilterSelected = useCallback((attributeId, valueId) =>
    selectedFilters.some((f) => f.attributeId === attributeId && f.valueId === valueId),
    [selectedFilters]
  );

  const clearAllFilters = useCallback(() => {
    setSelectedFilters([]);
  }, []);

  const resetToCategoryOnly = useCallback(() => {
    if (id) {
      setSelectedFilters([{ attributeId: "Category", valueId: id }]);
    }
  }, [id]);

  // Filter rendering component
  const FilterSection = ({ isMobile = false }) => (
    <div className={isMobile ? "mobile-filter-body" : "filterpart"}>
      {filtersLoading ? (
        <FilterSkeleton />
      ) : (
        attributesData?.map((attr) => (
          <div
            className={isMobile ? "mb-3" : `filterbox ${expandedFilters[attr._id] ? "active" : ""}`}
            key={attr._id}
          >
            {isMobile ? (
              <h6>{attr?.name_en}</h6>
            ) : (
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
            )}
            <div className={isMobile ? "" : "filterboxinner"}>
              <div className="row">
                {attributeValues[attr._id]?.map((val) => (
                  <div
                    className={isMobile ? "d-block mb-2" : "col-md-12 d-flex justify-content-between mb-3"}
                    key={val._id}
                  >
                    <label className={isMobile ? "d-block" : "custom-checkbox"}>
                      <input
                        type="checkbox"
                        checked={isFilterSelected(attr._id, val._id)}
                        onChange={(e) =>
                          handleFilterChange(attr._id, val._id, e.target.checked)
                        }
                      />
                      {!isMobile && <span className="checkmark" />}
                      {" "}{val?.name_en || val?.value}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );

  return (
    <>
      <Header />

      {currentDesignerId && (
        designerLoading ? (
          <DesignerBannerSkeleton />
        ) : designerData && (
          <div className="designerbanner">
            <div className="designerimg">
              <img
                src={designerData?.cover_image}
                alt="Cover"
                onError={(e) => {
                  e.target.src = "/images/default-cover.jpg";
                }}
              />
            </div>
            <div className="designerlogo">
              <img
                src={designerData?.logo}
                alt="Logo"
                style={{ borderRadius: "50%",width:'140px',height:'140px' }}
                onError={(e) => {
                  e.target.src = "/images/default-logo.png";
                }}
              />
            </div>
          </div>
        )
      )}

      <div className="productpage padding pt-md-4 pt-0">
        <div className="container">
          <div className="row">
            <div className="col-md-12 mb-4">
              <div className="row align-items-center productpagetop">
                <div className="col-md-12 mb-4">
                  <div className="productpagehead d-flex align-items-center justify-content-between">
                    <div>
                      <h2>{designerData?.full_name}</h2>
                      <span>{products?.length || 0} Items</span>
                    </div>
                  </div>
                </div>
                
                {!isMobile && (
                  <div className="col-md-6 col-3">
                    <div className="filtermainhead">Filter</div>
                  </div>
                )}
                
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

            <div className="col-md-12 px-md-0">
              <div className="row">
                <div className="col-md-3 d-none d-md-block filtercol">
                  <FilterSection />
                </div>

                <div className="col-md-9 productcol">
                  <div className="row">
                    <Products 
                      products={products} 
                      loading={loading} 
                      classType={"col-small"} 
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showFilterModal && (
        <div className="mobile-filter-overlay">
          <div className="mobile-filter-content">
            <div className="mobile-filter-header d-flex justify-content-between align-items-center mb-3">
              <h5>Filters</h5>
              <button
                className="btn-close position-relative"
                style={{ top: '0px' }}
                onClick={() => setShowFilterModal(false)}
                aria-label="Close"
              />
            </div>

            <FilterSection isMobile={true} />
            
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
<Chatbot/>
      <Footer />

      <style>{`
        /* Skeleton loader */
        .skeleton-loader {
          background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
          background-size: 200% 100%;
          animation: loading 1.5s infinite;
          border-radius: 4px;
        }
        
        @keyframes loading {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        /* Mobile filter overlay */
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