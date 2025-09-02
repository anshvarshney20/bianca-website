import React from 'react'

const AIRecommendation = () => {
  return (
<>
  <div className="ai_recommdation padding">
    <div className="container">
      <div className="row ai_recommdation_row">
        <div className="col-md-12 mb-4">
          <div className="row align-items-center">
            <div className="col">
              <div className="commanhead">AI Recommdation</div>
            </div>
            <div className="col-auto">
              <a className="seeallbtn" href="javascript:;">See all <img src="/assets/img/seeall.png" alt /></a>
            </div>
          </div>
        </div>
        <div className="col-md-12">
          <div className="ai_recommdationslider owl-carousel">
            <div className="aisliderbox">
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
                  <a className="addtocart1" href="javascript:;"><img src="/assets/img/whitebag.png" alt /> ADD TO CART</a>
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

export default AIRecommendation
