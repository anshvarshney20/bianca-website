import React from "react";
import { Link } from "react-router-dom";
import Products from "../Products/Products";
import { t } from "i18next";

const BestSellingProduct = ({ products, loading }) => {
  // Get first 3 products or empty array if none
  const displayedProducts = products?.slice(0, 10 ) || [];

  return (
    <div className="bestsellingproduct padding pt-4">
      <div className="container">
        <div className="row">
          <div className="col-md-12 mb-4">
            <div className="row align-items-center">
              <div className="col">
                <div className="commanhead">{t('Best Selling Products')}</div>
              </div>
              <div className="col-auto">
                <Link to="/Product/All/Best-Selling-Products" className="seeallbtn">
                  {t('See all')} <img src="assets/img/seeall.png" alt="See all" />
                </Link>
              </div>
            </div>
          </div>
          <div className="col-md-12">
            <div className="row">
              {/* <div className="col-lg-5 mb-lg-0 mb-md-4 mb-4">
                <div className="bestselleingbox">
                  <img src="assets/img/bestselleing.png" alt="Bestsellers" />
                  <div className="bestselleingtext">
                    <span>Bestsellers</span>
                    <h3>Extra 15% Off</h3>
                  </div>
                </div>
              </div> */}
              <div className="col-lg-12">
                <div className="row">
              <Products products={products} loading={loading} classType={"col-large"}/>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BestSellingProduct;