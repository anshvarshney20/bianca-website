import React, { useCallback, useEffect, useState } from "react";
import Header from "./HomeComponents/Header";
import Footer from "./HomeComponents/Footer";
import { useLocation, useParams } from "react-router-dom";
import { callMiddleWare } from "../httpServices/webHttpServices";
import Products from "../Pages/Products/Products";

const SeeAllProduct = () => {
  const { name } = useParams();
  const [error, setError] = useState(null);
  const location = useLocation();
  const desginerData = location?.state?.desginerData;

  const [products, setNewProducts] = useState([]);
  const [attributesData, setAttributesData] = useState([]);
  const [attributeValues, setAttributeValues] = useState({});
  const [loading, setLoading] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState([]); // Track selected filters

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

  // ─── Get Products ────────────────────────────
  const getSeeAllProducts = useCallback(async () => {
    const payload = {
      "search": "",
      "page": 1,
      "pageSize": 10,
      filterIds: selectedFilters.length > 0 ? selectedFilters : [
        {
          "attributeId": "",
          "valueId": ""
        }
      ]
    }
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
  }, [selectedFilters]); // Add selectedFilters as dependency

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
  }, [getSeeAllProducts]); // This will refetch when selectedFilters change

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