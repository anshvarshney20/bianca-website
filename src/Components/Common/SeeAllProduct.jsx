import React, { useCallback, useEffect, useState } from "react";
import Header from "./HomeComponents/Header";
import Footer from "./HomeComponents/Footer";
import { useLocation, useParams, useSearchParams } from "react-router-dom";
import { callMiddleWare } from "../httpServices/webHttpServices";
import Products from "../Pages/Products/Products";

const SeeAllProduct = () => {
  const { name } = useParams();
  const [error, setError] = useState(null);
  const location = useLocation();
  const desginerData = location?.state?.desginerData;
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setNewProducts] = useState([]);
  const [attributesData, setAttributesData] = useState([]);
  const [attributeValues, setAttributeValues] = useState({});
  const [loading, setLoading] = useState(false);
  const SORT_BY_OPTIONS = [
    {
      id: 1,
      name: 'New Arrivals ',
    },
    {
      id: 2,
      name: 'Name (A-Z)',
    },
    {
      id: 3,
      name: 'Name (Z-A)',
    },
    {
      id: 4,
      name: 'Price: Low to High',
    },
    {
      id: 5,
      name: 'Price: High to Low',
    },
  ];
  // Initialize selectedFilters from URL params
  const [selectedFilters, setSelectedFilters] = useState(() => {
    const params = [];
    searchParams.forEach((value, key) => {
      if (key.startsWith('filter_')) {
        const attributeId = key.replace('filter_', '');
        value.split(',').forEach(valueId => {
          if (valueId) {
            params.push({ attributeId, valueId });
          }
        });
      }
    });
    return params;
  });

  // Update URL when filters change
  useEffect(() => {
    const newParams = new URLSearchParams();
    
    // Group filters by attributeId
    const filtersByAttribute = {};
    selectedFilters.forEach(filter => {
      if (!filtersByAttribute[filter.attributeId]) {
        filtersByAttribute[filter.attributeId] = [];
      }
      filtersByAttribute[filter.attributeId].push(filter.valueId);
    });
    
    // Add filters to URL params
    Object.entries(filtersByAttribute).forEach(([attributeId, valueIds]) => {
      newParams.set(`filter_${attributeId}`, valueIds.join(','));
    });
    
    setSearchParams(newParams);
  }, [selectedFilters, setSearchParams]);

  // Handle filter selection
  const handleFilterChange = (attributeId, valueId, isChecked) => {
    setSelectedFilters(prev => {
      if (isChecked) {
        // Add filter
        return [...prev, { attributeId, valueId }];
      } else {
        // Remove filter
        return prev.filter(
          filter => !(filter.attributeId === attributeId && filter.valueId === valueId)
        );
      }
    });
  };

  // Check if a filter is selected (for checkbox checked state)
  const isFilterSelected = (attributeId, valueId) => {
    return selectedFilters.some(
      filter => filter.attributeId === attributeId && filter.valueId === valueId
    );
  };

  // ─── Get Products ────────────────────────────
  const getSeeAllProducts = useCallback(async () => {
    const payload = {
      "search": "",
      "page": 1,
      "pageSize": 10,
      filterIds: selectedFilters,
      sortBy:SORT_BY_OPTIONS
    };
    
    try {
      setLoading(true);
      setError(null);
      const response = await callMiddleWare({
        method: "PATCH",
        endpoint: "products/getProducts",
        data: payload,
      });
      setNewProducts(response?.results?.products || []);
    } catch (error) {
      console.error("New arrivals fetch error:", error?.message);
      setError(error?.message);
    } finally {
      setLoading(false);
    }
  }, [selectedFilters]);

  // ─── Get Attributes ────────────────────────────
  const getAttributes = async () => {
    try {
      const response = await callMiddleWare({
        method: "PATCH",
        endpoint: "products/getAttributes",
      });
      const attrs = response?.results?.attributes || [];
      setAttributesData(attrs);

      // fetch values for each attribute
      attrs.forEach((attr) => getValues(attr._id));
    } catch (error) {
      console.log(error?.message);
    }
  };

  // ─── Get Values of attribute ────────────────────────────
  const getValues = async (attributeId) => {
    try {
      const payload = { attributeIds: [attributeId], type: attributeId };
      const response = await callMiddleWare({
        method: "PATCH",
        endpoint: "products/getValues",
        data: payload,
      });
      setAttributeValues((prev) => ({
        ...prev,
        [attributeId]: response?.results?.values || [],
      }));
    } catch (error) {
      console.log(error?.message);
    }
  };

  useEffect(() => {
    getAttributes();
  }, []);

  useEffect(() => {
    getSeeAllProducts();
  }, [getSeeAllProducts]);

  return (
    <>
      <Header />
      {location.pathname.startsWith("/Designer/") && (
        <div className="designerbanner">
          <div className="designerimg">
            <img src={desginerData?.cover_image} alt="Cover" />
          </div>
          <div className="designerlogo">
            <img
              src={desginerData?.logo}
              alt="Logo"
              style={{ borderRadius: "50%" }}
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
                  <div className="productpagehead d-flex align-items-center">
                    <h2>{name}</h2>{" "}
                    <span>{products?.length || 0} Items</span>
                  </div>
                </div>
                <div className="col-md-6 col-3">
                  <div className="filtermainhead">Filter</div>
                </div>
                <div className="col-md-6 col-9 text-end">
                  <div className="sortby">
                    <span>Sort By:</span>
                    <select id="sort" className="sort-select form-select">
                      <option value="recommended" selected>
                        Recommended
                      </option>
                      <option value="newest">Newest</option>
                      <option value="price-low-high">
                        Price: Low to High
                      </option>
                      <option value="price-high-low">
                        Price: High to Low
                      </option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Filters + Products */}
            <div className="col-md-12 px-md-0">
              <div className="row">
                {/* Sidebar Filters */}
                <div className="col-md-3 filtercol">
                  <div className="filterpart">
                    {attributesData?.map((attr) => (
                      <div className="filterbox" key={attr._id}>
                        <div className="fiterboxhead">{attr?.name_en}</div>
                        <div className="filterboxinner">
                          <div className="row">
                            {attributeValues[attr._id]?.map((val) => (
                              <div
                                className="col-md-12 d-flex justify-content-between mb-3"
                                key={val._id}
                              >
                                <div className="customcheckbox">
                                  <label className="custom-checkbox">
                                    <input 
                                      type="checkbox" 
                                      checked={isFilterSelected(attr._id, val._id)}
                                      onChange={(e) => 
                                        handleFilterChange(attr._id, val._id, e.target.checked)
                                      } 
                                    />
                                    <span className="checkmark" />
                                    {val?.name_en || val?.value}
                                  </label>
                                </div>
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

      <Footer />
    </>
  );
};

export default SeeAllProduct;