import React, { useEffect, Suspense, lazy } from "react";
import Header from "../../Common/HomeComponents/Header";
import Footer from "../../Common/HomeComponents/Footer";
import Banners from "./Banners";
import PromotionalBanner from "./PromotionalBanner";
import BannerCategory from "./BannerCategory";
import NewArrivals from "./NewArrivals";
import BestSellingProduct from "./BestSellingProduct";
import ProductDetail from "./ProductDetail";
import TrendingProduct from "./TrendingProduct";
import Loader from "../../Common/Loader";
import useHomeStore from "../../app/homeStore";
import { t } from "i18next";

// Lazy load heavy components
const AIRecommendation = lazy(() => import("./AIRecommendation"));
const TopDesigner = lazy(() => import("./TopDesigner"));
const HomeService = lazy(() => import("./HomeService"));
const ChatBot = lazy(() => import("../../Common/HomeComponents/ChatBot"));

// Loading fallback component
const LazyLoader = () => (
  <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
    <div className="spinner-border text-primary" role="status">
      <span className="visually-hidden">Loading...</span>
    </div>
  </div>
);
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
    criticalDataLoaded,
    fetchHomeData,
  } = useHomeStore();

  useEffect(() => {
    fetchHomeData();
  }, [fetchHomeData]);

  if (loading && !criticalDataLoaded) {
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

      {/* Critical content - always show when available */}
      {bannerData.length > 0 && <Banners bannerData={bannerData} loading={loading} />}
      {bannerData.length > 0 && <PromotionalBanner bannerData={bannerData} loading={loading} />}
      {category.length > 0 && <BannerCategory category={category} loading={loading} />}

      {/* Secondary content - show when available */}
      {products.length > 0 && <NewArrivals products={products} loading={!products.length && loading} />}
      {bestSellingData.length > 0 && <BestSellingProduct products={bestSellingData} loading={!bestSellingData.length && loading} />}
      <ProductDetail />
      {trendingProduct.length > 0 && <TrendingProduct products={trendingProduct} loading={!trendingProduct.length && loading} />}

      {/* Tertiary content - lazy loaded */}
      {recommendedData.length > 0 && (
        <Suspense fallback={<LazyLoader />}>
          <AIRecommendation products={recommendedData} loading={!recommendedData.length && loading} />
        </Suspense>
      )}

      {fashionData.length > 0 && (
        <Suspense fallback={<LazyLoader />}>
          <TopDesigner fashionData={fashionData} loading={!fashionData.length && loading} />
        </Suspense>
      )}

      <Suspense fallback={<LazyLoader />}>
        <HomeService />
      </Suspense>

      <Suspense fallback={<LazyLoader />}>
        <ChatBot />
      </Suspense>

      <Footer />
    </>
  );
};

export default React.memo(Homepage);
