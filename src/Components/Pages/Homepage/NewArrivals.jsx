import React, { useState } from 'react'
import Products from '../Products/Products'
import { callMiddleWare } from '../../httpServices/webHttpServices'
import { Link } from 'react-router-dom'
import { t } from "i18next";

const NewArrivals = ({products, loading}) => {
  const [showAll, setShowAll] = useState(false);

  // Show first 6 products initially, all if expanded
  const displayedProducts = showAll ? products : (products?.slice(0, 6) || []);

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
               <div className="col-auto" dir='ltr'>
            <Link to="/Product/All/New-Arrival" className="seeallbtn">{t('See all')} <img src="assets/img/seeall.png" alt /></Link>
          </div>
              </div>
            </div>
            <div className="col-md-12">
              <div className="row productrow ">

                <Products products={displayedProducts} loading={loading} classType={"col-medium"}/>

              </div>
            </div>

            {/* Show More Button */}
            {products && products.length > 6 && (
              <div className="col-md-12 text-center mt-4">
                <button
                  className="btn btn-outline-primary"
                  onClick={() => setShowAll(!showAll)}
                  style={{
                    padding: '10px 30px',
                    borderRadius: '25px',
                    fontWeight: '500'
                  }}
                >
                  {showAll ? t('Show Less') : `${t('Show More')} (${products.length - 6} ${t('more items')})`}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default NewArrivals
