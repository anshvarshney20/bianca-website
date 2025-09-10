import React from 'react';
import Slider from 'react-slick';
import Products from '../Products/Products';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { Link } from 'react-router-dom';

const AIRecommendation = ({ products, loading }) => {
  // Slider configuration
  const sliderSettings = {
    dots: false,
    infinite: false,
    speed: 500,
    slidesToShow: 4,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
          infinite: true,
          dots: true
        }
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
          initialSlide: 2
        }
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1
        }
      }
    ]
  };

  return (
    <>
      <div className="ai_recommdation padding">
        <div className="container">
          <div className="row ai_recommdation_row">
            <div className="col-md-12 mb-4">
              <div className="row align-items-center">
                <div className="col">
                  <div className="commanhead">AI Recommendation</div>
                </div>
                <div className="col-auto">
               <Link to="/Product/All/AI-Recommendation" className="seeallbtn">
                    See all <img src="/assets/img/seeall.png" alt="See all" />
                  </Link>
                </div>
              </div>
            </div>
            <div className="col-md-12">
              {loading ? (
                <div>Loading recommendations...</div>
              ) : (
                <Slider {...sliderSettings} className="product-slider">
                  {products.map((product, index) => (
                    <div key={index} className="px-2">
                        <div className="col-medium" >
                       <Products                         products={[product]}  loading={loading} classType={"col-medium"}/>
                      </div>
                    </div>
                  ))}
                </Slider>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AIRecommendation;