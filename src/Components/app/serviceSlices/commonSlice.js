import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { callMiddleWare } from "../../httpServices/webHttpServices";
import { addAsyncThunkHandlers } from "../reduxHelpers";
import { authAdmin } from "../../httpServices/commonEndPoints";
import toast from "react-hot-toast";

// ─── THUNKS ────────────────────────────────────────────────
export const getAddress = createAsyncThunk("common/getAddress", async (_, thunkAPI) => {
  try {
    const response = await callMiddleWare({
      method: "get",
      endpoint: "user/getAddress",
    });
    return response.results;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});
export const getProfile = createAsyncThunk("common/getProfile", async (_, thunkAPI) => {
  try {
    const response = await callMiddleWare({
      method: "get",
      endpoint: "user/getMyProfile",
    });
    return response.results.user;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.message || error.message);
  }
});
export const getCart = createAsyncThunk("common/getCart", async (_, thunkAPI) => {
  try {
    const response = await callMiddleWare({
      method: "get",
      endpoint: "products/getMyCart",
    });
    return response.results;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});
export const userLogin = createAsyncThunk(
  "auth/userLogin",
  async ({ data }, { rejectWithValue }) => {
    try {
      const res = await callMiddleWare({
        method: "PUT",
        endpoint: "auth/userLogin",
        data,
      });

      if (res?.error) {
        return rejectWithValue(res?.message || "Login failed");
      }

      return res;
    } catch (error) {
      return rejectWithValue(
        error.response?.message || error.message || "Login error"
      );
    }
  }
);
export const wishCart = createAsyncThunk("common/wishCart", async (data, thunkAPI) => {
  try {
    const response = await callMiddleWare({
      method: "post",
      endpoint: "products/addProductInWishList",
      data,
    });
    return response.results;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});
export const wishListCart = createAsyncThunk("common/wishListCart", async (data, thunkAPI) => {
  try {
    const response = await callMiddleWare({
      method: "patch",
      endpoint: "products/getMyWishList",
      data,
    });
    return response.results;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});
export const giftCardsLists = createAsyncThunk("common/giftCards", async (data, thunkAPI) => {
  try {
    const response = await callMiddleWare({
      method: "patch",
      endpoint: "products/getGiftCards",
      data,
    });
    return response.results;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});
export const addCart = createAsyncThunk("common/addCart", async (data, thunkAPI) => {
  try {
    const response = await callMiddleWare({
      method: "post",
      endpoint: "products/addToCart",
      data,
    });
    if (!response?.error) {
      toast.success(response?.message)
      return response.data.results;
    }
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
  }
});

// ─── INITIAL STATE ─────────────────────────────────────────

const initialState = {
  isLoading: false,
  isError: false,
  error: null,
  address: null,
  profile: null,
  cartState: "",
  isUserLoggedIn: false,
  wishListState: 0,
  wishState: [],
  cartState:0,
  giftCards:[]
};

// ─── SLICE ─────────────────────────────────────────────────

const commonSlice = createSlice({
  name: "common",
  initialState,
  reducers: {
    logoutProfile: (state) => {
      state.profile = null;
      state.isUserLoggedIn = false;
      state.error = null;
      state.isError = false;
      state.wishListState = 0;
      state.wishState = [];
      state.address = null;
      state.cartState = ""
      state.giftCards = []
    },
  },
  extraReducers: (builder) => {
    addAsyncThunkHandlers(builder, getAddress, "address");
    addAsyncThunkHandlers(builder, wishCart, "wishListState");
    addAsyncThunkHandlers(builder, wishListCart, "wishState");
    addAsyncThunkHandlers(builder, giftCardsLists, "giftCards");
    addAsyncThunkHandlers(builder, getCart, "cartState");
    addAsyncThunkHandlers(builder, getProfile, "profile");
    addAsyncThunkHandlers(builder, userLogin, "profile", (state, action) => {
      state.profile = action.payload;
      state.isUserLoggedIn = true;
    });
    addAsyncThunkHandlers(builder, addCart, "cartState", (state, action) => {
      state.cartState = action.payload;
      state.isUserLoggedIn = true;
    });
  },
});

// ─── EXPORTS ───────────────────────────────────────────────

export const { logoutProfile } = commonSlice.actions;
export default commonSlice.reducer;
