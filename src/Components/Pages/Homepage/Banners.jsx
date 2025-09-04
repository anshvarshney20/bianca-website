import React from 'react';
import Slider from 'react-slick';
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
const Banners = ({ bannerData, loading }) => {
  // Slider settings
  const settings = {
    dots: false,
    infinite: true,
    speed: 500,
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

  // Check if bannerData has the expected structure
  if (!bannerData) {
    return (
      <div className="bannersection">
        <div className="container">
          <div className="row justify-content-end">
            <div className="col-md-6">
              <div className="bannercontent text-center">
                <h1>BE A QUEEN</h1>
                <h2>LUXURIOUS EVENING <br /> DRESS COLLECTION</h2>
                <a href="#shop">SHOP NOW</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
      <Slider {...settings}>
        {bannerData?.map((banner) => (
         <>
      <div className="bannersection" style={{
          backgroundImage: `url(${banner?.image})`,
        }}>
  <div className="container">
    <div className="row justify-content-end">
      <div className="col-md-6">
        <div className="bannercontent text-center">
          <h1>{banner?.title_en}</h1>
          <h2>{banner?.description_en}</h2>
          <a href="javascript:;">SHOP NOW</a>
        </div>
      </div>
    </div>
  </div>
</div>

         </>
        ))}
      </Slider>
  );
};
export default Banners
