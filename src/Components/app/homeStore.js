import { create } from "zustand";
import { callMiddleWare } from "../httpServices/webHttpServices";
import { t } from "i18next";

const useHomeStore = create((set, get) => ({
  category: [],
  products: [],
  recommendedData: [],
  bestSellingData: [],
  fashionData: [],
  bannerData: [],
  trendingProduct: [],
  loading: false,
  error: null,
  criticalDataLoaded: false,

  // Fetch critical homepage data first (banners, categories)
  fetchCriticalData: async () => {
    const state = get();
    if (state.criticalDataLoaded) {
      return;
    }

    set({ loading: true, error: null });
    try {
      const [categoryRes, bannerRes] = await Promise.all([
        callMiddleWare({
          method: "PATCH",
          endpoint: "products/getCategoryList",
          data: { search: "", page: 1, pageSize: 50 },
        }),
        callMiddleWare({
          method: "PATCH",
          endpoint: "analytics/getBanners",
          data: {
            search: "",
            type: "Product",
            bannerType: "Hero",
            categoryId: "",
            page: 1,
            pageSize: 6,
          },
        }),
      ]);

      set({
        category: categoryRes?.results?.categories || [],
        bannerData: bannerRes?.results?.banners || [],
        criticalDataLoaded: true,
        loading: false,
      });

      // Load secondary data after critical data is loaded
      get().fetchSecondaryData();
    } catch (err) {
      console.error("Critical data fetch error:", err);
      set({ error: err?.message, loading: false });
    }
  },

  // Fetch secondary data (products, recommendations, etc.)
  fetchSecondaryData: async () => {
    const state = get();
    if (
      state.products.length ||
      state.recommendedData.length ||
      state.bestSellingData.length
    ) {
      return;
    }

    try {
      // Stagger the API calls with small delays to avoid overwhelming the server
      const [
        newRes,
        bestSellingRes,
        trendingRes,
      ] = await Promise.all([
        callMiddleWare({
          method: "PATCH",
          endpoint: "products/getNewProducts",
          data: { page: 1, pageSize: 6 },
        }),
        callMiddleWare({
          method: "PATCH",
          endpoint: "products/getBestSellingProducts",
          data: { page: 1, pageSize: 6 },
        }),
        callMiddleWare({
          method: "PATCH",
          endpoint: "products/getTrendingProducts",
          data: { page: 1, pageSize: 6 },
        }),
      ]);

      set({
        products: newRes?.results?.products || [],
        bestSellingData: bestSellingRes?.results?.products || [],
        trendingProduct: trendingRes?.results?.products || [],
      });

      // Load less critical data last
      setTimeout(() => {
        get().fetchRemainingData();
      }, 100);
    } catch (err) {
      console.error("Secondary data fetch error:", err);
    }
  },

  // Fetch remaining data (recommendations, brands)
  fetchRemainingData: async () => {
    const state = get();
    if (state.recommendedData.length || state.fashionData.length) {
      return;
    }

    try {
      const [recommendedRes, brandRes] = await Promise.all([
        callMiddleWare({
          method: "PATCH",
          endpoint: "products/getRecomendedProducts",
          data: { page: 1, pageSize: 5 },
        }),
        callMiddleWare({
          method: "PATCH",
          endpoint: "products/getBrandList",
          data: { search: "", page: 1, pageSize: 10 },
        }),
      ]);

      set({
        recommendedData: recommendedRes?.results?.products || [],
        fashionData: brandRes?.results?.brands || [],
      });
    } catch (err) {
      console.error("Remaining data fetch error:", err);
    }
  },

  // Main fetch function - backwards compatible
  fetchHomeData: async () => {
    const state = get();
    if (state.criticalDataLoaded) {
      return;
    }

    await get().fetchCriticalData();
  },
}));

export default useHomeStore;
