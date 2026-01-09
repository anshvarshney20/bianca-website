import React, { useState } from "react";
import { Link } from "react-router-dom";
import Products from "../Products/Products";
import { t } from "i18next";

const BestSellingProduct = ({ products, loading }) => {
  const [showAll, setShowAll] = useState(false);

  // Show first 6 products initially, all if expanded
  const displayedProducts = showAll ? (products || []) : (products?.slice(0, 6) || []);

  return (
    <div className="bestsellingproduct padding pt-4">
      <div className="container">
        <div className="row">
          <div className="col-md-12 mb-4">
            <div className="row align-items-center">
              <div className="col">
                <div className="commanhead">{t('Best Selling Products')}</div>
              </div>
              <div className="col-auto" dir="ltr">
                <Link to="/Product/All/Best-Selling-Products" className="seeallbtn">
                  {t('See all')} <img src="assets/img/seeall.png" style={{direction:'ltr'}}alt="See all" />
                </Link>
              </div>
            </div>
          </div>
          <div className="col-md-12">
            <div className="row">

              <div className="col-lg-12">
                <div className="row">
              <Products products={displayedProducts} loading={loading} classType={"col-large"}/>
                </div>
              </div>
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
  );
};

export default BestSellingProduct;