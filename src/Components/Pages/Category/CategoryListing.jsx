import React from 'react'
import Header from '../../Common/HomeComponents/Header'
import Footer from '../../Common/HomeComponents/Footer'

const CategoryListing = () => {
  return (
<>
<Header/>
<div className="productpage padding padding pt-md-4 pt-0">
  <div className="container">
    <div className="row">
      <div className="col-md-12 mb-4">
        <div className="row align-items-center productpagetop">
          <div className="col-md-12 mb-4">
            <div className="productpagehead d-flex align-items-center">
              <h2>You may also Like</h2> <span>1788 Items</span>
            </div>
          </div>
          <div className="col-md-6 col-3">
            <div className="filtermainhead">
              Filter
            </div>
          </div>
          <div className="col-md-6 col-9 text-end">
            <div className="sortby">
              <span>Sort By:</span>
              <select id="sort" className="sort-select form-select">
                <option value="recommended" selected>Recommended</option>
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
                <div className="fiterboxhead">
                  Filter By Price
                </div>
                <div className="filterboxinner">
                  <div className="row priceinput">
                    <div className="col-6 pe-1">
                      <label className="labelinput" htmlFor>MIN</label>
                      <input type="text" placeholder="Enter Price" className="form-control" />
                    </div>
                    <div className="col-6 ps-1">
                      <label className="labelinput" htmlFor>Max</label>
                      <input type="text" placeholder="Enter Price" className="form-control" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="filterbox">
                <div className="fiterboxhead">
                  Color
                </div>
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
                <div className="fiterboxhead">
                  Size
                </div>
                <div className="filterboxinner px-4">
                  <div className="row">  
                    <div className="col-auto mb-3 px-2">
                      <a className="sizebtn" href="javascript:;">10</a>
                    </div>
                    <div className="col-auto mb-3 px-2">
                      <a className="sizebtn" href="javascript:;">10</a>
                    </div>
                    <div className="col-auto mb-3 px-2">
                      <a className="sizebtn" href="javascript:;">10</a>
                    </div>
                    <div className="col-auto mb-3 px-2">
                      <a className="sizebtn active" href="javascript:;">10</a>
                    </div>
                    <div className="col-auto mb-3 px-2">
                      <a className="sizebtn" href="javascript:;">10</a>
                    </div>
                    <div className="col-auto mb-3 px-2">
                      <a className="sizebtn" href="javascript:;">10</a>
                    </div>
                    <div className="col-auto mb-3 px-2">
                      <a className="sizebtn" href="javascript:;">10</a>
                    </div>
                    <div className="col-auto mb-3 px-2">
                      <a className="sizebtn" href="javascript:;">10</a>
                    </div>
                    <div className="col-auto mb-3 px-2">
                      <a className="sizebtn" href="javascript:;">10</a>
                    </div>
                    <div className="col-auto mb-3 px-2">
                      <a className="sizebtn" href="javascript:;">10</a>
                    </div>
                    <div className="col-auto mb-3 px-2">
                      <a className="sizebtn" href="javascript:;">10</a>
                    </div>
                    <div className="col-auto mb-3 px-2">
                      <a className="sizebtn" href="javascript:;">10</a>
                    </div>
                    <div className="col-auto mb-3 px-2">
                      <a className="sizebtn" href="javascript:;">10</a>
                    </div>
                    <div className="col-auto mb-3 px-2">
                      <a className="sizebtn" href="javascript:;">10</a>
                    </div>
                    <div className="col-auto mb-3 px-2">
                      <a className="sizebtn" href="javascript:;">10</a>
                    </div>
                  </div>
                </div>
              </div>
              <div className="filterbox">
                <div className="fiterboxhead">
                  Brand
                </div>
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
                <div className="fiterboxhead">
                  Desinger
                </div>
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
                      <a href="#" className="more-link">+More</a>
                    </div> 
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-9 productcol">
            <div className="row">
              <div className="col-lg-3 col-md-4 mb-4">
                <div className="productcomman">
                  <div className="productcommanimg mb-2">
                    <img src="/assets/img/product1.jpg" alt />
                    <a className="favicon" href="javascript:;"><img src="/assets/img/heart.png" alt /></a>
                  </div>
                  <div className="productcommandetails">
                    <div className="colorboxes d-flex align-items-center mb-2">
                      <div className="cb_cmn cb_1" />
                      <div className="cb_cmn cb_2" />
                      <div className="cb_cmn cb_3" />
                      <div className="cb_cmn cb_4" />
                    </div>
                    <a href="product-details.html" className="productname">Couture KN 25789</a>
                    <div className="productprice mb-2">
                      803.60 $
                    </div>
                    <a className="addtocart" href="add-to-cart.html"><img src="/assets/img/bag.png" alt /> ADD TO CART</a>
                  </div>
                </div>
              </div>
              <div className="col-lg-3 col-md-4 mb-4">
                <div className="productcomman">
                  <div className="productcommanimg mb-2">
                    <img src="/assets/img/product2.png" alt />
                    <a className="favicon" href="javascript:;"><img src="/assets/img/heart.png" alt /></a>
                  </div>
                  <div className="productcommandetails">
                    <div className="colorboxes d-flex align-items-center mb-2">
                      <div className="cb_cmn cb_1" />
                      <div className="cb_cmn cb_2" />
                      <div className="cb_cmn cb_3" />
                      <div className="cb_cmn cb_4" />
                    </div>
                    <a href="product-details.html" className="productname">Couture KN 25789</a>
                    <div className="productprice mb-2">
                      803.60 $
                    </div>
                    <a className="addtocart" href="add-to-cart.html"><img src="/assets/img/bag.png" alt /> ADD TO CART</a>
                  </div>
                </div>
              </div>
              <div className="col-lg-3 col-md-4 mb-4">
                <div className="productcomman">
                  <div className="productcommanimg mb-2">
                    <img src="/assets/img/product3.png" alt />
                    <a className="favicon" href="javascript:;"><img src="/assets/img/heart.png" alt /></a>
                  </div>
                  <div className="productcommandetails">
                    <div className="colorboxes d-flex align-items-center mb-2">
                      <div className="cb_cmn cb_1" />
                      <div className="cb_cmn cb_2" />
                      <div className="cb_cmn cb_3" />
                      <div className="cb_cmn cb_4" />
                    </div>
                    <a href="product-details.html" className="productname">Couture KN 25789</a>
                    <div className="productprice mb-2">
                      803.60 $
                    </div>
                    <a className="addtocart" href="add-to-cart.html"><img src="/assets/img/bag.png" alt /> ADD TO CART</a>
                  </div>
                </div>
              </div>
              <div className="col-lg-3 col-md-4 mb-4">
                <div className="productcomman">
                  <div className="productcommanimg mb-2">
                    <img src="/assets/img/product4.jpg" alt />
                    <a className="favicon" href="javascript:;"><img src="/assets/img/heart.png" alt /></a>
                  </div>
                  <div className="productcommandetails">
                    <div className="colorboxes d-flex align-items-center mb-2">
                      <div className="cb_cmn cb_1" />
                      <div className="cb_cmn cb_2" />
                      <div className="cb_cmn cb_3" />
                      <div className="cb_cmn cb_4" />
                    </div>
                    <a href="product-details.html" className="productname">Couture KN 25789</a>
                    <div className="productprice mb-2">
                      803.60 $
                    </div>
                    <a className="addtocart" href="add-to-cart.html"><img src="/assets/img/bag.png" alt /> ADD TO CART</a>
                  </div>
                </div>
              </div>
              <div className="col-lg-3 col-md-4 mb-4">
                <div className="productcomman">
                  <div className="productcommanimg mb-2">
                    <img src="/assets/img/product1.jpg" alt />
                    <a className="favicon" href="javascript:;"><img src="/assets/img/heart.png" alt /></a>
                  </div>
                  <div className="productcommandetails">
                    <div className="colorboxes d-flex align-items-center mb-2">
                      <div className="cb_cmn cb_1" />
                      <div className="cb_cmn cb_2" />
                      <div className="cb_cmn cb_3" />
                      <div className="cb_cmn cb_4" />
                    </div>
                    <a href="product-details.html" className="productname">Couture KN 25789</a>
                    <div className="productprice mb-2">
                      803.60 $
                    </div>
                    <a className="addtocart" href="add-to-cart.html"><img src="/assets/img/bag.png" alt /> ADD TO CART</a>
                  </div>
                </div>
              </div>
              <div className="col-lg-3 col-md-4 mb-4">
                <div className="productcomman">
                  <div className="productcommanimg mb-2">
                    <img src="/assets/img/product2.png" alt />
                    <a className="favicon" href="javascript:;"><img src="/assets/img/heart.png" alt /></a>
                  </div>
                  <div className="productcommandetails">
                    <div className="colorboxes d-flex align-items-center mb-2">
                      <div className="cb_cmn cb_1" />
                      <div className="cb_cmn cb_2" />
                      <div className="cb_cmn cb_3" />
                      <div className="cb_cmn cb_4" />
                    </div>
                    <a href="product-details.html" className="productname">Couture KN 25789</a>
                    <div className="productprice mb-2">
                      803.60 $
                    </div>
                    <a className="addtocart" href="add-to-cart.html"><img src="/assets/img/bag.png" alt /> ADD TO CART</a>
                  </div>
                </div>
              </div>
              <div className="col-lg-3 col-md-4 mb-4">
                <div className="productcomman">
                  <div className="productcommanimg mb-2">
                    <img src="/assets/img/product3.png" alt />
                    <a className="favicon" href="javascript:;"><img src="/assets/img/heart.png" alt /></a>
                  </div>
                  <div className="productcommandetails">
                    <div className="colorboxes d-flex align-items-center mb-2">
                      <div className="cb_cmn cb_1" />
                      <div className="cb_cmn cb_2" />
                      <div className="cb_cmn cb_3" />
                      <div className="cb_cmn cb_4" />
                    </div>
                    <a href="product-details.html" className="productname">Couture KN 25789</a>
                    <div className="productprice mb-2">
                      803.60 $
                    </div>
                    <a className="addtocart" href="add-to-cart.html"><img src="/assets/img/bag.png" alt /> ADD TO CART</a>
                  </div>
                </div>
              </div>
              <div className="col-lg-3 col-md-4 mb-4">
                <div className="productcomman">
                  <div className="productcommanimg mb-2">
                    <img src="/assets/img/product4.jpg" alt />
                    <a className="favicon" href="javascript:;"><img src="/assets/img/heart.png" alt /></a>
                  </div>
                  <div className="productcommandetails">
                    <div className="colorboxes d-flex align-items-center mb-2">
                      <div className="cb_cmn cb_1" />
                      <div className="cb_cmn cb_2" />
                      <div className="cb_cmn cb_3" />
                      <div className="cb_cmn cb_4" />
                    </div>
                    <a href="product-details.html" className="productname">Couture KN 25789</a>
                    <div className="productprice mb-2">
                      803.60 $
                    </div>
                    <a className="addtocart" href="add-to-cart.html"><img src="/assets/img/bag.png" alt /> ADD TO CART</a>
                  </div>
                </div>
              </div>
              <div className="col-lg-3 col-md-4 mb-4">
                <div className="productcomman">
                  <div className="productcommanimg mb-2">
                    <img src="/assets/img/product3.png" alt />
                    <a className="favicon" href="javascript:;"><img src="/assets/img/heart.png" alt /></a>
                  </div>
                  <div className="productcommandetails">
                    <div className="colorboxes d-flex align-items-center mb-2">
                      <div className="cb_cmn cb_1" />
                      <div className="cb_cmn cb_2" />
                      <div className="cb_cmn cb_3" />
                      <div className="cb_cmn cb_4" />
                    </div>
                    <a href="product-details.html" className="productname">Couture KN 25789</a>
                    <div className="productprice mb-2">
                      803.60 $
                    </div>
                    <a className="addtocart" href="add-to-cart.html"><img src="/assets/img/bag.png" alt /> ADD TO CART</a>
                  </div>
                </div>
              </div>
              <div className="col-lg-3 col-md-4 mb-4">
                <div className="productcomman">
                  <div className="productcommanimg mb-2">
                    <img src="/assets/img/product4.jpg" alt />
                    <a className="favicon" href="javascript:;"><img src="/assets/img/heart.png" alt /></a>
                  </div>
                  <div className="productcommandetails">
                    <div className="colorboxes d-flex align-items-center mb-2">
                      <div className="cb_cmn cb_1" />
                      <div className="cb_cmn cb_2" />
                      <div className="cb_cmn cb_3" />
                      <div className="cb_cmn cb_4" />
                    </div>
                    <a href="product-details.html" className="productname">Couture KN 25789</a>
                    <div className="productprice mb-2">
                      803.60 $
                    </div>
                    <a className="addtocart" href="add-to-cart.html"><img src="/assets/img/bag.png" alt /> ADD TO CART</a>
                  </div>
                </div>
              </div>
              <div className="col-lg-3 col-md-4 mb-4">
                <div className="productcomman">
                  <div className="productcommanimg mb-2">
                    <img src="/assets/img/product1.jpg" alt />
                    <a className="favicon" href="javascript:;"><img src="/assets/img/heart.png" alt /></a>
                  </div>
                  <div className="productcommandetails">
                    <div className="colorboxes d-flex align-items-center mb-2">
                      <div className="cb_cmn cb_1" />
                      <div className="cb_cmn cb_2" />
                      <div className="cb_cmn cb_3" />
                      <div className="cb_cmn cb_4" />
                    </div>
                    <a href="product-details.html" className="productname">Couture KN 25789</a>
                    <div className="productprice mb-2">
                      803.60 $
                    </div>
                    <a className="addtocart" href="add-to-cart.html"><img src="/assets/img/bag.png" alt /> ADD TO CART</a>
                  </div>
                </div>
              </div>
              <div className="col-lg-3 col-md-4 mb-4">
                <div className="productcomman">
                  <div className="productcommanimg mb-2">
                    <img src="/assets/img/product2.png" alt />
                    <a className="favicon" href="javascript:;"><img src="/assets/img/heart.png" alt /></a>
                  </div>
                  <div className="productcommandetails">
                    <div className="colorboxes d-flex align-items-center mb-2">
                      <div className="cb_cmn cb_1" />
                      <div className="cb_cmn cb_2" />
                      <div className="cb_cmn cb_3" />
                      <div className="cb_cmn cb_4" />
                    </div>
                    <a href="product-details.html" className="productname">Couture KN 25789</a>
                    <div className="productprice mb-2">
                      803.60 $
                    </div>
                    <a className="addtocart" href="add-to-cart.html"><img src="/assets/img/bag.png" alt /> ADD TO CART</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<Footer/>
</>
  )
}

export default CategoryListing
