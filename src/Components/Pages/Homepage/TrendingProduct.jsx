import React from "react";
import { Link } from "react-router-dom";
import Products from "../Products/Products";
import { t } from "i18next";

const TrendingProduct = ({ products, loading }) => {
  // Handle the nested API response structure
  const productList = products?.products || products || [];
  const displayedProducts = productList.slice(0, 10);

  // Helper function to get valid CSS color from color name
  const getColorValue = (colorName) => {
    if (!colorName) return "#ccc";
    
    const colorMap = {
      black: "#000000",
      red: "#ff0000",
      blue: "#0000ff",
      green: "#008000",
      white: "#ffffff",
      yellow: "#ffff00",
      purple: "#800080",
      pink: "#ffc0cb",
      orange: "#ffa500",
      gray: "#808080",
      brown: "#a52a2a",
      // Add more mappings as needed
    };
    
    return colorMap[colorName.toLowerCase()] || "#ccc";
  };

  return (
    <div className="bestsellingproduct padding pt-4">
      <div className="container">
        <div className="row">
          <div className="col-md-12 mb-4">
            <div className="row align-items-center">
              <div className="col">
                <div className="commanhead">{t('Trending Products')}</div>
              </div>
              <div className="col-auto" dir="ltr">
                <Link to="/Product/All/Trending-Products" className="seeallbtn">
                  {t('See all')} <img src="assets/img/seeall.png" alt="See all products" />
                </Link>
              </div>
            </div>
          </div>
          <div className="col-md-12">
            <div className="row">
              <div className="col-lg-12">
                <div className="row">
                <Products products={products} loading={loading} classType={"col-large"}/>
                </div>
              </div>
              {/* <div className="col-lg-5 mb-lg-0 mb-md-4 mb-4">
                <div className="bestselleingbox">
                  <img src="assets/img/bestselleing.png" alt="Bestsellers promotion" />
                  <div className="bestselleingtext">
                    <span>Bestsellers</span>
                    <h3>Extra 15% Off</h3>
                  </div>
                </div>
              </div> */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrendingProduct;