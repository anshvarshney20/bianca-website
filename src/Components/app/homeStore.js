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

  // Fetch all homepage data only once
  fetchHomeData: async () => {
    const state = get();
    if (
      state.category.length ||
      state.products.length ||
      state.bannerData.length
    ) {
      // Already cached ✅
      return;
    }

    set({ loading: true, error: null });
    try {
      const [
        categoryRes,
        newRes,
        recommendedRes,
        bestSellingRes,
        trendingRes,
        bannerRes,
        brandRes,
      ] = await Promise.all([
        callMiddleWare({
          method: "PATCH",
          endpoint: "products/getCategoryList",
          data: { search: "", page: 1, pageSize: 50 },
        }),
        callMiddleWare({
          method: "PATCH",
          endpoint: "products/getNewProducts",
          data: { page: 1, pageSize: 10 },
        }),
        callMiddleWare({
          method: "PATCH",
          endpoint: "products/getRecomendedProducts",
          data: { page: 1, pageSize: 10 },
        }),
        callMiddleWare({
          method: "PATCH",
          endpoint: "products/getBestSellingProducts",
          data: { page: 1, pageSize: 10 },
        }),
        callMiddleWare({
          method: "PATCH",
          endpoint: "products/getTrendingProducts",
          data: { page: 1, pageSize: 10 },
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
            pageSize: 10,
          },
        }),
        callMiddleWare({
          method: "PATCH",
          endpoint: "products/getBrandList",
          data: { search: "", page: 1, pageSize: 10 },
        }),
      ]);

      set({
        category: categoryRes?.results?.categories || [],
        products: newRes?.results?.products || [],
        recommendedData: recommendedRes?.results?.products || [],
        bestSellingData: bestSellingRes?.results?.products || [],
        trendingProduct: trendingRes?.results?.products || [],
        bannerData: bannerRes?.results?.banners || [],
        fashionData: brandRes?.results?.brands || [],
        loading: false,
      });
    } catch (err) {
      console.error("Home data fetch error:", err);
      set({ error: err?.message, loading: false });
    }
  },
}));

export default useHomeStore;
