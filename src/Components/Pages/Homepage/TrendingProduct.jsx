import React from 'react'

const TrendingProduct = () => {
  return (
<>

<div className="bestsellingproduct padding pt-4">
    <div className="container">
      <div className="row">
        <div className="col-md-12 mb-4">
          <div className="row align-items-center">
            <div className="col">
              <div className="commanhead">Trending Products</div>
            </div>
            <div className="col-auto">
              <a className="seeallbtn" href="javascript:;">See all <img src="/assets/img/seeall.png" alt /></a>
            </div>
          </div>
        </div>
        <div className="col-md-12">
          <div className="row"> 
            <div className="col-lg-7">
              <div className="row">
                <div className="col-lg-4 col-md-4 mb-md-0 mb-4">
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
                      <div className="productname">Couture KN 25789</div>
                      <div className="productprice mb-2">
                        803.60 $
                      </div>
                      <a className="addtocart" href="javascript:;" data-bs-toggle="modal" data-bs-target="#addtocard"><img src="/assets/img/bag.png" alt /> ADD TO CART</a>
                    </div>
                  </div>
                </div>
                <div className="col-lg-4 col-md-4 mb-md-0 mb-4">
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
                      <div className="productname">Couture KN 25789</div>
                      <div className="productprice mb-2">
                        803.60 $
                      </div>
                      <a className="addtocart" href="javascript:;" data-bs-toggle="modal" data-bs-target="#addtocard"><img src="/assets/img/bag.png" alt /> ADD TO CART</a>
                    </div>
                  </div>
                </div>
                <div className="col-lg-4 col-md-4 mb-md-0 mb-4">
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
                      <div className="productname">Couture KN 25789</div>
                      <div className="productprice mb-2">
                        803.60 $
                      </div>
                      <a className="addtocart" href="javascript:;" data-bs-toggle="modal" data-bs-target="#addtocard"><img src="/assets/img/bag.png" alt /> ADD TO CART</a>
                    </div>
                  </div>
                </div> 
              </div>
            </div>
            <div className="col-lg-5 mt-lg-0 mt-md-4">
              <div className="bestselleingbox">
                <img src="/assets/img/trendingproduct.png" alt />
                <div className="bestselleingtext">
                  <span>5000+ STYLES</span>
                  <h3>Discover the latest Launches</h3>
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

export default TrendingProduct
