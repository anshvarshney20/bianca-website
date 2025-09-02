import React from 'react'
import Header from '../../Common/HomeComponents/Header'
import Footer from '../../Common/HomeComponents/Footer'

const Cart = () => {
  return (
<>
<Header/>
<div>
  <div className="cartpage py-md-5 py-4">
    <div className="cart-container">
      <div className="row"> 
        <div className="col-lg-7 ">
          <div className="samedesignborder mb-3">
            <div className="row">
              <div className="col-md-12 mb-3">
                <div className="cartpagehead">
                  Products
                </div>
              </div>
              <div className="col-md-12 mb-3">
                <div className="cartproductbox">
                  <div className="row">
                    <div className="col-md-auto mb-md-0 mb-3">
                      <div className="cartproductimg">
                        <img src="assets/img/cartproduct.png" alt />
                      </div>
                    </div>
                    <div className="col mb-md-0 mb-3">
                      <div className="cartproductcontent">
                        <a className="cartproduct mb-1" href="javascript:;">Scarpe</a>
                        <span>Couture BA 43516</span>
                        <div className="pricecart mb-1">
                          $ 160.72 <del>$ 170.72</del>
                        </div>
                        <div className="deliverytime mb-1"><img src="assets/img/cartvan.png" alt /> 18-25 days delivery</div>
                        <div className="row mt-2">
                          <div className="col-md-auto col-6 mt-md-0 mt-2 pe-0">
                            <div className="cartselect">
                              <select className="form-select" aria-label="Default select example">
                                <option selected>Size: L</option>
                                <option value={1}>Size: M</option>
                                <option value={2}>Size: XL</option>
                                <option value={3}>Size: XXL</option>
                              </select>
                            </div>
                          </div>
                          <div className="col-md-auto col-6 mt-md-0 mt-2 pe-md-0">
                            <div className="cartselect">
                              <select className="form-select" aria-label="Default select example">
                                <option selected>Qty:  01</option>
                                <option value={1}>02</option>
                                <option value={2}>03</option>
                                <option value={3}>04</option>
                              </select>
                            </div>
                          </div> 
                        </div>
                      </div>
                    </div>
                    <div className="col-md-auto">
                      <a className="trashbtn" href="javascript:;"><img src="assets/img/carttrash.png" alt /></a>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-md-12 mb-3">
                <div className="cartproductbox">
                  <div className="row">
                    <div className="col-md-auto mb-md-0 mb-3">
                      <div className="cartproductimg">
                        <img src="assets/img/cartproduct.png" alt />
                      </div>
                    </div>
                    <div className="col mb-md-0 mb-3">
                      <div className="cartproductcontent">
                        <a className="cartproduct mb-1" href="javascript:;">Scarpe</a>
                        <span>Couture BA 43516</span>
                        <div className="pricecart mb-1">
                          $ 160.72 <del>$ 170.72</del>
                        </div>
                        <div className="deliverytime mb-1"><img src="assets/img/cartvan.png" alt /> 18-25 days delivery</div>
                        <div className="row mt-2">
                          <div className="col-md-auto col-6 mt-md-0 mt-2 pe-0">
                            <div className="cartselect">
                              <select className="form-select" aria-label="Default select example">
                                <option selected>Size: L</option>
                                <option value={1}>Size: M</option>
                                <option value={2}>Size: XL</option>
                                <option value={3}>Size: XXL</option>
                              </select>
                            </div>
                          </div>
                          <div className="col-md-auto col-6 mt-md-0 mt-2 pe-md-0">
                            <div className="cartselect">
                              <select className="form-select" aria-label="Default select example">
                                <option selected>Qty:  01</option>
                                <option value={1}>02</option>
                                <option value={2}>03</option>
                                <option value={3}>04</option>
                              </select>
                            </div>
                          </div> 
                        </div>
                      </div>
                    </div>
                    <div className="col-md-auto">
                      <a className="trashbtn" href="javascript:;"><img src="assets/img/carttrash.png" alt /></a>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-md-12 mb-3">
                <div className="cartproductbox">
                  <div className="row">
                    <div className="col-md-auto mb-md-0 mb-3">
                      <div className="cartproductimg">
                        <img src="assets/img/cartproduct.png" alt />
                      </div>
                    </div>
                    <div className="col mb-md-0 mb-3">
                      <div className="cartproductcontent">
                        <a className="cartproduct mb-1" href="javascript:;">Scarpe</a>
                        <span>Couture BA 43516</span>
                        <div className="pricecart mb-1">
                          $ 160.72 <del>$ 170.72</del>
                        </div>
                        <div className="deliverytime mb-1"><img src="assets/img/cartvan.png" alt /> 18-25 days delivery</div>
                        <div className="row mt-2">
                          <div className="col-md-auto col-6 mt-md-0 mt-2 pe-0">
                            <div className="cartselect">
                              <select className="form-select" aria-label="Default select example">
                                <option selected>Size: L</option>
                                <option value={1}>Size: M</option>
                                <option value={2}>Size: XL</option>
                                <option value={3}>Size: XXL</option>
                              </select>
                            </div>
                          </div>
                          <div className="col-md-auto col-6 mt-md-0 mt-2 pe-md-0">
                            <div className="cartselect">
                              <select className="form-select" aria-label="Default select example">
                                <option selected>Qty:  01</option>
                                <option value={1}>02</option>
                                <option value={2}>03</option>
                                <option value={3}>04</option>
                              </select>
                            </div>
                          </div> 
                        </div>
                      </div>
                    </div>
                    <div className="col-md-auto">
                      <a className="trashbtn" href="javascript:;"><img src="assets/img/carttrash.png" alt /></a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div> 
        </div>
        <div className="col-lg-5">
          <div className="samedesignborder mb-3">
            <div className="row">
              <div className="col-md-12 mb-3 d-flex align-items-center justify-content-between">
                <div className="couponhead">Select Coupons</div>
                <a className="allcoupon" href="#">All Coupons <img src="assets/img/couponarrow.png" alt /></a>
              </div>
              <div className="col-md-12">
                <a className="couponbtns row align-items-center" href="#">
                  <div className="col d-flex align-items-center">
                    <img src="assets/img/coupon.png" alt />
                    <span>Apply Coupons</span>
                  </div>
                  <div className="col-auto">
                    <img src="assets/img/arroww.png" alt />
                  </div>
                </a>
              </div>
            </div>
          </div> 
          <div className="samedesignborder mb-3">
            <div className="ordersummary"> 
              <div className="couponhead mb-3">Price Details</div>
              <div className="ordersummryinner">
                <div className="ordersummrytxt">
                  <strong>Subtotal</strong>
                  <span>280.50 $ </span>
                </div>
                <div className="ordersummrytxt">
                  <strong>Discounts</strong>
                  <span>-10.50 $</span>
                </div>
                <div className="ordersummrytxt">
                  <strong>Platform Free</strong>
                  <span>-$10.50</span>
                </div>
              </div>
              <div className="ordersummrytotal">
                <strong>Grand Total</strong>
                <strong>$300.90</strong>
              </div>
            </div>
          </div>
          <a className="authbtns2" href="address.html">CHECKOUT</a>
        </div>
      </div>
    </div>
  </div>
  <div className="similarproduct py-5">
    <div className="cart-container">
      <div className="row">
        <div className="col-md-12 mb-4">
          <div className="similarproducthead">
            You may also Like
          </div>
        </div>
        <div className="col-md-12">
          <div className="row">
            <div className="col-lg-3 col-md-4 mb-lg-0 mb-md-4 mb-4">
              <div className="productcomman">
                <div className="productcommanimg mb-2">
                  <img src="assets/img/product1.jpg" alt />
                  <a className="favicon" href="javascript:;"><img src="assets/img/heart.png" alt /></a>
                </div>
                <div className="productcommandetails">
                  <div className="colorboxes d-flex align-items-center mb-2">
                    <div className="cb_cmn cb_1" />
                    <div className="cb_cmn cb_2" />
                    <div className="cb_cmn cb_3" />
                    <div className="cb_cmn cb_4" />
                  </div>
                  <div className="productname">Couture KN 25789</div>
                  <div className="productprice mb-2">
                    803.60 $
                  </div>
                  <a className="addtocart" href="javascript:;" data-bs-toggle="modal" data-bs-target="#addtocard"><img src="assets/img/bag.png" alt /> ADD TO CART</a>
                </div>
              </div>
            </div>
            <div className="col-lg-3 col-md-4 mb-lg-0 mb-md-4 mb-4">
              <div className="productcomman">
                <div className="productcommanimg mb-2">
                  <img src="assets/img/product2.png" alt />
                  <a className="favicon" href="javascript:;"><img src="assets/img/heart.png" alt /></a>
                </div>
                <div className="productcommandetails">
                  <div className="colorboxes d-flex align-items-center mb-2">
                    <div className="cb_cmn cb_1" />
                    <div className="cb_cmn cb_2" />
                    <div className="cb_cmn cb_3" />
                    <div className="cb_cmn cb_4" />
                  </div>
                  <div className="productname">Couture KN 25789</div>
                  <div className="productprice mb-2">
                    803.60 $
                  </div>
                  <a className="addtocart" href="javascript:;" data-bs-toggle="modal" data-bs-target="#addtocard"><img src="assets/img/bag.png" alt /> ADD TO CART</a>
                </div>
              </div>
            </div>
            <div className="col-lg-3 col-md-4 mb-lg-0 mb-md-4 mb-4">
              <div className="productcomman">
                <div className="productcommanimg mb-2">
                  <img src="assets/img/product3.png" alt />
                  <a className="favicon" href="javascript:;"><img src="assets/img/heart.png" alt /></a>
                </div>
                <div className="productcommandetails">
                  <div className="colorboxes d-flex align-items-center mb-2">
                    <div className="cb_cmn cb_1" />
                    <div className="cb_cmn cb_2" />
                    <div className="cb_cmn cb_3" />
                    <div className="cb_cmn cb_4" />
                  </div>
                  <div className="productname">Couture KN 25789</div>
                  <div className="productprice mb-2">
                    803.60 $
                  </div>
                  <a className="addtocart" href="javascript:;" data-bs-toggle="modal" data-bs-target="#addtocard"><img src="assets/img/bag.png" alt /> ADD TO CART</a>
                </div>
              </div>
            </div>
            <div className="col-lg-3 col-md-4 mb-lg-0 mb-md-4 mb-4">
              <div className="productcomman">
                <div className="productcommanimg mb-2">
                  <img src="assets/img/product4.jpg" alt />
                  <a className="favicon" href="javascript:;"><img src="assets/img/heart.png" alt /></a>
                </div>
                <div className="productcommandetails">
                  <div className="colorboxes d-flex align-items-center mb-2">
                    <div className="cb_cmn cb_1" />
                    <div className="cb_cmn cb_2" />
                    <div className="cb_cmn cb_3" />
                    <div className="cb_cmn cb_4" />
                  </div>
                  <div className="productname">Couture KN 25789</div>
                  <div className="productprice mb-2">
                    803.60 $
                  </div>
                  <a className="addtocart" href="javascript:;" data-bs-toggle="modal" data-bs-target="#addtocard"><img src="assets/img/bag.png" alt /> ADD TO CART</a>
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

export default Cart
