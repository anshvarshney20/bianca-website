import React from 'react'
import Products from '../Products/Products'

const AIRecommendation = ({products,loading}) => {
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
                        <div className="row productrow">

       <Products products={products} loading={loading}/>
       </div>
        </div>
      </div>
    </div>
  </div>
</>
  )
}

export default AIRecommendation
