import React, { useCallback, useEffect, useState } from "react";
import Header from "./HomeComponents/Header";
import Footer from "./HomeComponents/Footer";
import { useLocation, useParams, useSearchParams } from "react-router-dom";
import { callMiddleWare } from "../httpServices/webHttpServices";
import Products from "../Pages/Products/Products";

const BASE_URL = process.env.REACT_APP_BASE_URL || ""; // update your base URL if needed

const SeeAllProduct = () => {
  const { name } = useParams();
  const location = useLocation();
  const [designerData, setDesignerData] = useState(location?.state?.desginerData || null);

  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setNewProducts] = useState([]);
  const [attributesData, setAttributesData] = useState([]);
  const [attributeValues, setAttributeValues] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const SORT_BY_OPTIONS = [
    { id: 1, name: "New Arrivals" },
    { id: 2, name: "Name (A-Z)" },
    { id: 3, name: "Name (Z-A)" },
    { id: 4, name: "Price: Low to High" },
    { id: 5, name: "Price: High to Low" },
  ];

  // ─── Filters from URL ────────────────────────────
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

  useEffect(() => {
    const newParams = new URLSearchParams();
    const filtersByAttribute = {};

    selectedFilters.forEach((filter) => {
      if (!filtersByAttribute[filter.attributeId]) {
        filtersByAttribute[filter.attributeId] = [];
      }
      filtersByAttribute[filter.attributeId].push(filter.valueId);
    });

    Object.entries(filtersByAttribute).forEach(([attributeId, valueIds]) => {
      newParams.set(`filter_${attributeId}`, valueIds.join(","));
    });

    setSearchParams(newParams);
  }, [selectedFilters, setSearchParams]);

  const handleFilterChange = (attributeId, valueId, isChecked) => {
    setSelectedFilters((prev) =>
      isChecked
        ? [...prev, { attributeId, valueId }]
        : prev.filter(
            (f) => !(f.attributeId === attributeId && f.valueId === valueId)
          )
    );
  };

  const isFilterSelected = (attributeId, valueId) =>
    selectedFilters.some(
      (f) => f.attributeId === attributeId && f.valueId === valueId
    );

  // ─── Get Products ────────────────────────────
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
          sortBy: SORT_BY_OPTIONS,
        },
      });
      setNewProducts(response?.results?.products || []);
    } catch (err) {
      console.error("Products fetch error:", err?.message);
      setError(err?.message);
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

  // ─── Fetch Designer Fallback ────────────────────────────
  // useEffect(() => {
  //   if (!designerData && name) {
  //     (async () => {
  //       try {
  //         const response = await callMiddleWare({
  //           method: "GET",
  //           endpoint: `designer/${name}`,
  //         });
  //         setDesignerData(response?.results || null);
  //       } catch (err) {
  //         console.error("Designer fetch error:", err.message);
  //       }
  //     })();
  //   }
  // }, [designerData, name]);

  useEffect(() => {
    getAttributes();
  }, []);

  useEffect(() => {
    getSeeAllProducts();
  }, [getSeeAllProducts]);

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
                    <h2>{name}</h2>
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
                      <option value="recommended" defaultValue>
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
                                      checked={isFilterSelected(
                                        attr._id,
                                        val._id
                                      )}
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
