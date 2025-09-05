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
  const desginerData = location?.state?.desginerData
  console.log(desginerData)
  const [products, setNewProducts] = useState([]);
  const [attributesData,setAttributesData] = useState([])
  const [loading, setLoading] = useState(false);
  const getSeeAllProducts = useCallback(async () => {
    const payload = {
      // search: "",
      // page: 1,
      // pageSize: 10,
      // sortBy: 0,
      // isNew: true,
      // month: 0,
      // year: 0,
      // type: "",
      // wearingType: "string",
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
      setLoading(false);
    } catch (error) {
      console.error("New arrivals fetch error:", error?.message);
      setError(error?.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const getAttributes = async () => {
    try {
      const response = await callMiddleWare({
        method: 'PATCH',
        endpoint: 'products/getAttributes',
      })
      setAttributesData(response?.results?.attributes)
    } catch (error) {
      console.log(error?.message)
    }
  }
  const getValues = async () => {
    const payload = {

    }
    try {
      const response = await callMiddleWare({
        method: 'PATCH',
        endpoint: 'products/getValues',
        data: payload
      })
    } catch (error) {
      console.log(error?.message)
    }
  }
  useEffect(() => {
    getAttributes()
    getSeeAllProducts();
    getValues()
  }, []);
  return (
    <>
      <Header />
      {location.pathname.startsWith('/Designer/') && (
        <div className="designerbanner">
          <div className="designerimg">
            <img src={desginerData?.cover_image} alt="Cover" />
          </div>
          <div className="designerlogo">
            <img src={desginerData?.logo} alt="Logo" style={{ borderRadius: '50%' }} />
          </div>
        </div>
      )}

      <div className="productpage padding pt-md-4 pt-0">
        <div className="container">
          <div className="row">
            <div className="col-md-12 mb-4">
              <div className="row align-items-center productpagetop">
                <div className="col-md-12 mb-4">
                  <div className="productpagehead d-flex align-items-center">
                    <h2>{name}</h2> <span>{products?.length || 0} Items</span>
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
                      <option value="price-low-high">Price: Low to High</option>
                      <option value="price-high-low">Price: High to Low</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-12 px-md-0">
              <div className="row">
                <div className="col-md-3 filtercol">
                  <div className="filterpart">
                    <div className="filterbox">
                      <div className="fiterboxhead">Filter By Price</div>
                      <div className="filterboxinner">
                        <div className="row priceinput">
                          <div className="col-6 pe-1">
                            <label className="labelinput" htmlFor>
                              MIN
                            </label>
                            <input
                              type="text"
                              placeholder="Enter Price"
                              className="form-control"
                            />
                          </div>
                          <div className="col-6 ps-1">
                            <label className="labelinput" htmlFor>
                              Max
                            </label>
                            <input
                              type="text"
                              placeholder="Enter Price"
                              className="form-control"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="filterbox">
                      <div className="fiterboxhead">Color</div>
                      <div className="filterboxinner">
                        <div className="row">
                          <div className="col-md-12 d-flex justify-content-between mb-3">
                            <div className="customcheckbox">
                              <label className="custom-checkbox">
                                <input type="checkbox" />
                                <span className="checkmark" />
                                Red
                              </label>
                            </div>
                            <div className="productquantity">149</div>
                          </div>
                          <div className="col-md-12 d-flex justify-content-between mb-3">
                            <div className="customcheckbox">
                              <label className="custom-checkbox">
                                <input type="checkbox" />
                                <span className="checkmark" />
                                Deep Yellow
                              </label>
                            </div>
                            <div className="productquantity">149</div>
                          </div>
                          <div className="col-md-12 d-flex justify-content-between mb-3">
                            <div className="customcheckbox">
                              <label className="custom-checkbox">
                                <input type="checkbox" />
                                <span className="checkmark" />
                                Royal Blue
                              </label>
                            </div>
                            <div className="productquantity">149</div>
                          </div>
                          <div className="col-md-12 d-flex justify-content-between mb-3">
                            <div className="customcheckbox">
                              <label className="custom-checkbox">
                                <input type="checkbox" />
                                <span className="checkmark" />
                                Dark Black
                              </label>
                            </div>
                            <div className="productquantity">149</div>
                          </div>
                          <div className="col-md-12 d-flex justify-content-between mb-0">
                            <div className="customcheckbox">
                              <label className="custom-checkbox">
                                <input type="checkbox" />
                                <span className="checkmark" />
                                Purple
                              </label>
                            </div>
                            <div className="productquantity">149</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="filterbox">
                      <div className="fiterboxhead">Size</div>
                      <div className="filterboxinner px-4">
                        <div className="row">
                          <div className="col-auto mb-3 px-2">
                            <a className="sizebtn" href="javascript:;">
                              10
                            </a>
                          </div>
                          <div className="col-auto mb-3 px-2">
                            <a className="sizebtn" href="javascript:;">
                              10
                            </a>
                          </div>
                          <div className="col-auto mb-3 px-2">
                            <a className="sizebtn" href="javascript:;">
                              10
                            </a>
                          </div>
                          <div className="col-auto mb-3 px-2">
                            <a className="sizebtn active" href="javascript:;">
                              10
                            </a>
                          </div>
                          <div className="col-auto mb-3 px-2">
                            <a className="sizebtn" href="javascript:;">
                              10
                            </a>
                          </div>
                          <div className="col-auto mb-3 px-2">
                            <a className="sizebtn" href="javascript:;">
                              10
                            </a>
                          </div>
                          <div className="col-auto mb-3 px-2">
                            <a className="sizebtn" href="javascript:;">
                              10
                            </a>
                          </div>
                          <div className="col-auto mb-3 px-2">
                            <a className="sizebtn" href="javascript:;">
                              10
                            </a>
                          </div>
                          <div className="col-auto mb-3 px-2">
                            <a className="sizebtn" href="javascript:;">
                              10
                            </a>
                          </div>
                          <div className="col-auto mb-3 px-2">
                            <a className="sizebtn" href="javascript:;">
                              10
                            </a>
                          </div>
                          <div className="col-auto mb-3 px-2">
                            <a className="sizebtn" href="javascript:;">
                              10
                            </a>
                          </div>
                          <div className="col-auto mb-3 px-2">
                            <a className="sizebtn" href="javascript:;">
                              10
                            </a>
                          </div>
                          <div className="col-auto mb-3 px-2">
                            <a className="sizebtn" href="javascript:;">
                              10
                            </a>
                          </div>
                          <div className="col-auto mb-3 px-2">
                            <a className="sizebtn" href="javascript:;">
                              10
                            </a>
                          </div>
                          <div className="col-auto mb-3 px-2">
                            <a className="sizebtn" href="javascript:;">
                              10
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="filterbox">
                      <div className="fiterboxhead">Brand</div>
                      <div className="filterboxinner">
                        <div className="row">
                          <div className="col-md-12 d-flex justify-content-between mb-3">
                            <div className="customcheckbox">
                              <label className="custom-checkbox">
                                <input type="checkbox" />
                                <span className="checkmark" />
                                HERA
                              </label>
                            </div>
                            <div className="productquantity">149</div>
                          </div>
                          <div className="col-md-12 d-flex justify-content-between mb-3">
                            <div className="customcheckbox">
                              <label className="custom-checkbox">
                                <input type="checkbox" />
                                <span className="checkmark" />
                                AURA
                              </label>
                            </div>
                            <div className="productquantity">149</div>
                          </div>
                          <div className="col-md-12 d-flex justify-content-between mb-0">
                            <div className="customcheckbox">
                              <label className="custom-checkbox">
                                <input type="checkbox" />
                                <span className="checkmark" />
                                AVA
                              </label>
                            </div>
                            <div className="productquantity">149</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="filterbox">
                      <div className="fiterboxhead">Desinger</div>
                      <div className="filterboxinner">
                        <div className="row">
                          <div className="col-md-12 d-flex justify-content-between mb-3">
                            <div className="customcheckbox">
                              <label className="custom-checkbox">
                                <input type="checkbox" />
                                <span className="checkmark" />
                                Tarik_ediz
                              </label>
                            </div>
                            <div className="productquantity">149</div>
                          </div>
                          <div className="col-md-12 d-flex justify-content-between mb-3">
                            <div className="customcheckbox">
                              <label className="custom-checkbox">
                                <input type="checkbox" />
                                <span className="checkmark" />
                                fouad_sarkis
                              </label>
                            </div>
                            <div className="productquantity">149</div>
                          </div>
                          <div className="col-md-12 d-flex justify-content-between mb-3">
                            <div className="customcheckbox">
                              <label className="custom-checkbox">
                                <input type="checkbox" />
                                <span className="checkmark" />
                                bn_collections
                              </label>
                            </div>
                            <div className="productquantity">149</div>
                          </div>
                          <div className="col-md-12 d-flex justify-content-between mb-3">
                            <div className="customcheckbox">
                              <label className="custom-checkbox">
                                <input type="checkbox" />
                                <span className="checkmark" />
                                nour_fathallah
                              </label>
                            </div>
                            <div className="productquantity">149</div>
                          </div>
                          <div className="col-md-12 d-flex justify-content-between mb-3">
                            <div className="customcheckbox">
                              <label className="custom-checkbox">
                                <input type="checkbox" />
                                <span className="checkmark" />
                                Bilal_el_dana
                              </label>
                            </div>
                            <div className="productquantity">149</div>
                          </div>
                          {/* +More link */}
                          <div className="col-md-12">
                            <a href="#" className="more-link">
                              +More
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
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

      <Footer />
    </>
  );
};

export default SeeAllProduct;
