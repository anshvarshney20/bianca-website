import React from 'react';
import Slider from 'react-slick';
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { Link } from 'react-router-dom';
import { t } from "i18next";

const Banners = ({ bannerData, loading }) => {
  // Slider settings
  const settings = {
    dots: true,
    infinite: true,
    speed: 1000,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 5000,
    pauseOnHover: true,
    arrows: true,
    adaptiveHeight: true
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

  if (!bannerData) {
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

  return (
    <Slider {...settings}>
      {nonPromotionalBanners.map((banner) => (
        <Link
          to={`/Product/${banner?.productId || '#'}`}
          key={banner?._id || Math.random()}
        >
          <div
            className="bannersection"
            style={{
              backgroundImage: `url(${banner?.image})`,
            }}
          >
            <div className="container">
              <div className="row justify-content-end">
                <div className="col-md-6">
                  <div className="bannercontent text-center">
                    <h1 className='text-white'>
                      {banner?.title_en?.length > 30
                        ? banner?.title_en.slice(0, 30) + "..."
                        : banner?.title_en}
                    </h1>

                    <h2 className='text-white'>
                      {banner?.description_en?.length > 60
                        ? banner?.description_en.slice(0, 60) + "..."
                        : banner?.description_en}
                    </h2>

                  </div>
                </div>
              </div>
            </div>
          </div>
        </Link>
      ))}
    </Slider>
  );
};

export default Banners;
