import React, { useEffect } from 'react'
import Products from '../Products/Products'
import { callMiddleWare } from '../../httpServices/webHttpServices'

const NewArrivals = ({products,loading}) => {

  return (
    <>
      <div className="newrrivals padding pt-0">
        <div className="container">
          <div className="row">
            <div className="col-md-12 mb-4">
              <div className="row">
                <div className="col">
                  <div className="commanhead">New Arrivals</div>
                </div>
                <div className="col-auto">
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

export default NewArrivals
