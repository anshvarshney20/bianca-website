import React, { useEffect } from "react";
import Header from "../../Common/HomeComponents/Header";
import Footer from "../../Common/HomeComponents/Footer";
import Banners from "./Banners";
import PromotionalBanner from "./PromotionalBanner";
import BannerCategory from "./BannerCategory";
import NewArrivals from "./NewArrivals";
import BestSellingProduct from "./BestSellingProduct";
import ProductDetail from "./ProductDetail";
import TrendingProduct from "./TrendingProduct";
import AIRecommendation from "./AIRecommendation";
import TopDesigner from "./TopDesigner";
import HomeService from "./HomeService";
import ChatBot from "../../Common/HomeComponents/ChatBot";
import Loader from "../../Common/Loader";
import useHomeStore from "../../app/homeStore";
import { t } from "i18next";
const Homepage = () => {
  const {
    category,
    products,
    recommendedData,
    bestSellingData,
    fashionData,
    bannerData,
    trendingProduct,
    loading,
    error,
    fetchHomeData,
  } = useHomeStore();

  useEffect(() => {
    fetchHomeData();
  }, [fetchHomeData]);

  if (loading) {
    return (
      <>
        {/* <Header /> */}
        <Loader />
        {/* <Footer /> */}
      </>
    );
  }

  if (error) {
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        <h2>{t('Something went wrong')} 😢</h2>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <>
      <Header />
      <Banners bannerData={bannerData} loading={loading} /> 
      <PromotionalBanner bannerData={bannerData} loading={loading} />
      <BannerCategory category={category} loading={loading} />
      <NewArrivals products={products} loading={loading} /> 
      <BestSellingProduct products={bestSellingData} loading={loading} /> 
      <ProductDetail />
      <TrendingProduct products={trendingProduct} loading={loading} />
      <AIRecommendation products={recommendedData} loading={loading} />
      <TopDesigner fashionData={fashionData} loading={loading} />
      <HomeService />
      <ChatBot />
      <Footer />
    </>
  );
};

export default React.memo(Homepage);
