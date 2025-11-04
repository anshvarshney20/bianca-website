import React from 'react';
import Slider from 'react-slick';
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { Link } from 'react-router-dom';
import { t } from "i18next";

const Banners = ({ bannerData, loading }) => {
  console.log(bannerData)
  // Improved slider settings for smoother scrolling
  const settings = {
    dots: true,
    infinite: true,
    speed: 600, // Reduced for smoother feel
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 5000,
    pauseOnHover: true,
    arrows: true,
    adaptiveHeight: true,
    swipe: true,
    swipeToSlide: true,
    touchThreshold: 10,
    draggable: true,
    fade: false, // Set to true for fade effect instead of slide
    cssEase: 'cubic-bezier(0.645, 0.045, 0.355, 1)', // Smooth easing
    waitForAnimate: true,
    touchMove: true,
    focusOnSelect: false
  };

  if (loading) {
    return (
      <div className="bannersection">
        <div className="container">
          <div className="skeleton-slider">
            <div className="skeleton-image"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!bannerData || bannerData.length === 0) {
    return (
      <div className="bannersection">
        <div className="container">
          <div className="row justify-content-end">
            <div className="col-md-6">
              <div className="bannercontent text-center">
                <h1></h1>
                <h2></h2>
                <a href="#shop"></a>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Filter out promotional banners
  const nonPromotionalBanners = bannerData.filter(
    (banner) => banner.isPromotional === false || !banner.isPromotional
  );
  console.log(nonPromotionalBanners)

  return (
    <div className="banner-slider-container">
      <Slider {...settings}>
        {nonPromotionalBanners.map((banner) =>
      
        {
            console.log(banner?.image)
          return(
            (
          <div
            key={banner?._id || Math.random()}
            className="banner-slide"
          >
            <div
               to={`/Product/${banner.productId}`}
              className="bannersection"
              style={{
                backgroundImage: `url(${banner?.image})`,
              }}
            >
              <div className="container">
                <div className="row justify-content-end">
                  <div className="col-md-6">
                    <div className="bannercontent text-center">
                      {/* <h1 className='text-white'>
                        {banner?.title_en?.length > 30
                          ? banner?.title_en.slice(0, 30) + "..."
                          : banner?.title_en}
                      </h1>

                      <h2 className='text-white'>
                        {banner?.description_en?.length > 60
                          ? banner?.description_en.slice(0, 60) + "..."
                          : banner?.description_en}
                      </h2> */}

                      {/* Only make the CTA button clickable, not the entire banner */}
                      {/* {banner?.productId && (
                        <Link 
                          to={`/Product/${banner.productId}`}
                          className="banner-cta-btn"
                          onClick={(e) => e.stopPropagation()} // Prevent event bubbling
                        >
                          {t('Shop Now')}
                        </Link>
                      )} */}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
          )
        })}
      </Slider>
    </div>
  );
};

export default Banners;