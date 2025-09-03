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

const Homepage = () => {
  const [category, setCategory] = useState([]);
  const [products, setNewProducts] = useState([]);
  const [recommendedData, setRecommendedData] = useState([]);
  const [bestSellingData, setbestSellingData] = useState([]);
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
  }, [getNewArrivals, getCategory, getbestSellingProduct, getTrendingProduct]);

  return (
    <>
      <div>
        <Header />
        <Banners />
        <BannerCategory category={category} loading={loading} />
        <NewArrivals products={products} loading={loading} />
        <BestSellingProduct products={bestSellingData} loading={loading} />
        <TrendingProduct products={trendingProduct} loading={loading} />
        <AIRecommendation products={recommendedData} loading={loading} />
        <TopDesigner />
        <HomeService />
        <Footer />
      </div>
    </>
  );
};

export default React.memo(Homepage);
