import React, { useEffect } from 'react'
import Products from '../Products/Products'
import { callMiddleWare } from '../../httpServices/webHttpServices'
import { Link } from 'react-router-dom'
import { t } from "i18next";

const NewArrivals = ({products,loading}) => {

  return (
    <>
      <div className="newrrivals padding pt-0">
        <div className="container">
          <div className="row">
            <div className="col-md-12 mb-4">
              <div className="row">
                <div className="col">
                  <div className="commanhead">{t('New Arrivals')}</div>
                </div>
               <div className="col-auto">
            <Link to="/Product/All/New-Arrival" className="seeallbtn">{t('See all')} <img src="assets/img/seeall.png" alt /></Link>
          </div>
              </div>
            </div>
            <div className="col-md-12">
              <div className="row productrow ">
                
                <Products products={products} loading={loading} classType={"col-medium"}/>

              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default NewArrivals
