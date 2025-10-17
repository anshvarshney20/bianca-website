import React, { useEffect, useState, useCallback } from "react";
import Header from "../../Common/HomeComponents/Header";
import Footer from "../../Common/HomeComponents/Footer";
import TopDesigner from "./TopDesigner";
import BestSellingProduct from "./BestSellingProduct";
import AIRecommendation from "./AIRecommendation";
import TrendingProduct from "./TrendingProduct";
import NewArrivals from "./NewArrivals";
import Banners from "./Banners";
import BannerCategory from "./BannerCategory";
import HomeService from "./HomeService";
import { callMiddleWare } from "../../httpServices/webHttpServices";
import ChatBot from "../../Common/HomeComponents/ChatBot";
import ProductDetail from "./ProductDetail";
import { useSelector } from "react-redux";
import PromotionalBanner from "./PromotionalBanner";

const Homepage = () => {
  const [category, setCategory] = useState([]);
  const [products, setNewProducts] = useState([]);
  const [recommendedData, setRecommendedData] = useState([]);
  const [bestSellingData, setbestSellingData] = useState([]);
  const [fashionData, setFashionData] = useState([]);
  const [bannerData, setbannerData] = useState([]);
  const [trendingProduct, setTrendingProduct] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);


  // Memoized API calls to prevent recreation on every render
  const getCategory = useCallback(async () => {
    const payload = {
      search: "",
      page: 1,
      pageSize: 50,
    };

    try {
      setLoading(true);
      setError(null);
      const response = await callMiddleWare({
        method: "PATCH",
        endpoint: "products/getCategoryList",
        data: payload,
      });
      setCategory(response?.results?.categories || []);
    } catch (error) {
      console.error("Category fetch error:", error?.message);
      setError(error?.message);
    }
  }, []);

  const getNewArrivals = useCallback(async () => {
    const payload = {
      page: 1,
      pageSize: 10,
    };

    try {
      setLoading(true);
      setError(null);
      const response = await callMiddleWare({
        method: "PATCH",
        endpoint: "products/getNewProducts",
        data: payload,
      });
      setNewProducts(response?.results?.products || []);
      setLoading(false);
    } catch (error) {
      console.error("New arrivals fetch error:", error?.message);
      setError(error?.message);
    } finally {
      setLoading(false);
    }
  }, []);
  const getRecommended = useCallback(async () => {
    const payload = {
      page: 1,
      pageSize: 5,
    };

    try {
      setLoading(true);
      setError(null);
      const response = await callMiddleWare({
        method: "PATCH",
        endpoint: "products/getRecomendedProducts",
        data: payload,
      });
      setRecommendedData(response?.results?.products || []);
      setLoading(false);
    } catch (error) {
      console.error("New arrivals fetch error:", error?.message);
      setError(error?.message);
    } finally {
      setLoading(false);
    }
  }, []);
  const getbestSellingProduct = useCallback(async () => {
    const payload = {
      page: 1,
      pageSize: 3,
    };

    try {
      setLoading(true);
      setError(null);
      const response = await callMiddleWare({
        method: "PATCH",
        endpoint: "products/getBestSellingProducts",
        data: payload,
      });
      setbestSellingData(response?.results?.products || []);
      setLoading(false);
    } catch (error) {
      console.error("New arrivals fetch error:", error?.message);
      setError(error?.message);
    } finally {
      setLoading(false);
    }
  }, []);
  const getbannerProduct = useCallback(async () => {
    const payload = {
      search: "",
      type: "Product",
      bannerType: "Hero",
      categoryId: "",
      page: 1,
      pageSize: 10,
    };

    try {
      setLoading(true);
      setError(null);
      const response = await callMiddleWare({
        method: "PATCH",
        endpoint: "analytics/getBanners",
        data: payload,
      });

      // Check if response has the expected structure
      if (response.results.banners) {
        setbannerData(response.results.banners || []); // Set the entire response, not just response.results.banners
      } else {
        setbannerData({ results: { banners: [] } }); // Set empty banners array if structure is unexpected
        console.error("Unexpected API response structure");
      }
    } catch (error) {
      console.error("Banner fetch error:", error?.message);
      setError(error?.message);
      setbannerData({ results: { banners: [] } }); // Set empty banners on error
    } finally {
      setLoading(false);
    }
  }, []);
  const getBrandList = useCallback(async () => {
    const payload = {
      search: "",
      page: 1,
      pageSize: 10,
      startDate: "",
      endDate: "",
    };

    try {
      setLoading(true);
      setError(null);
      const response = await callMiddleWare({
        method: "PATCH",
        endpoint: "products/getBrandList",
        data: payload,
      });

      // Check if response has the expected structure
      if (response.results.brands) {
        setFashionData(response.results.brands); // Set the entire response, not just response.results.banners
      } else {
        setFashionData([]); // Set empty banners array if structure is unexpected
        console.error("Unexpected API response structure");
      }
    } catch (error) {
      console.error("Banner fetch error:", error?.message);
      setError(error?.message);
      setbannerData({ results: { banners: [] } }); // Set empty banners on error
    } finally {
      setLoading(false);
    }
  }, []);
  const getTrendingProduct = useCallback(async () => {
    const payload = {
      page: 1,
      pageSize: 3,
    };

    try {
      setLoading(true);
      setError(null);
      const response = await callMiddleWare({
        method: "PATCH",
        endpoint: "products/getTrendingProducts",
        data: payload,
      });
      setTrendingProduct(response?.results?.products || []);
      setLoading(false);
    } catch (error) {
      console.error("New arrivals fetch error:", error?.message);
      setError(error?.message);
    } finally {
      setLoading(false);
    }
  }, []);
  // Combined data fetching with proper cleanup
  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      setLoading(true);
      try {
        // Execute API calls in parallel for faster loading
        await Promise.all([
          getNewArrivals(),
          getCategory(),
          getRecommended(),
          getbestSellingProduct(),
          getTrendingProduct(),
          getbannerProduct(),
          getBrandList(),
        ]);
      } catch (error) {
        if (isMounted) {
          console.error("Data fetch error:", error?.message);
          setError(error?.message);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    // Cleanup function to prevent state updates on unmounted component
    return () => {
      isMounted = false;
    };
  }, [
    getNewArrivals,
    getCategory,
    getbestSellingProduct,
    getTrendingProduct,
    getbannerProduct,
    getBrandList,
  ]);

  const settings = {
    isOpen: true,
    general: {
      primaryColor: '#42b0c5',
      secondaryColor: '#491d8d',
      fontFamily: 'Arial, sans-serif',
      embedded: true
    },
    audio: {
      disabled: false,
    },
    chatHistory: {
      storageKey: "concepts_settings"
    }
    // other sections
  };
  const styles = {
    headerStyle: {
      background: '#000000ff',
      color: '#ffffff',
      padding: '10px',
    },
    chatWindowStyle: {
      backgroundColor: '#f2f2f2',
    },
    // ...other styles
  };
  const flow = {
    "start": {
      message: "Hello there!",
      path: "end"
    },
    "end": {
      message: "See you, goodbye!"
    }
  }
  return (
    <>
      <div>
        <Header />
        <Banners bannerData={bannerData} loading={loading} />
        <PromotionalBanner  bannerData={bannerData} loading={loading} />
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
      </div>
    </>
  );
};

export default React.memo(Homepage);
