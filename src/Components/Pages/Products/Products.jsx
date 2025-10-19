import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import {
  addCart,
  getCart,
  setScreenState,
  wishCart,
  wishListCart,
} from "../../app/serviceSlices/commonSlice";

const Products = ({ classType, products, loading }) => {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const [wishlistStatus, setWishlistStatus] = useState({});
  const [loadingCartItems, setLoadingCartItems] = useState({}); // Track loading state per product
  const [loadingWishlistItems, setLoadingWishlistItems] = useState({}); // Track loading state for wishlist operations

  const { isUserLoggedIn, isLoading, currency } = useSelector((state) => ({
    isUserLoggedIn: state?.commonSlice?.isUserLoggedIn,
    isLoading: state?.commonSlice?.isLoading,
    currency: state?.commonSlice?.currency,
  }));

  const COLOUR_MAP = {
    Red: "#FF0000",
    Green: "#008000",
    Blue: "#0000FF",
    Yellow: "#FFFF00",
    Orange: "#FFA500",
    Purple: "#800080",
    Pink: "#FFC0CB",
    Brown: "#A52A2A",
    Black: "#000000",
    White: "#FFFFFF",
    Gray: "#808080",
    Grey: "#808080",
    LightGray: "#D3D3D3",
    LightGrey: "#D3D3D3",
    DarkGray: "#A9A9A9",
    DarkGrey: "#A9A9A9",
    Cyan: "#00FFFF",
    Magenta: "#FF00FF",
    Maroon: "#800000",
    Navy: "#000080",
    Teal: "#008080",
    Lime: "#00FF00",
    Olive: "#808000",
    Beige: "#F5F5DC",
    Ivory: "#FFFFF0",
    Coral: "#FF7F50",
    Salmon: "#FA8072",
    Gold: "#FFD700",
    Silver: "#C0C0C0",
    Bronze: "#CD7F32",
    Mint: "#98FF98",
    Turquoise: "#40E0D0",
    Indigo: "#4B0082",
    Lavender: "#E6E6FA",
    Peach: "#FFE5B4",
    Khaki: "#F0E68C",
    Chocolate: "#D2691E",
    Crimson: "#DC143C",
    Plum: "#DDA0DD",
    "Sky Blue": "#87CEEB",
    Aquamarine: "#7FFFD4",
    Azure: "#F0FFFF",
    SlateGray: "#708090",
    "Light Blue": "#ADD8E6",
    "Dark Blue": "#00008B",
    "Light Green": "#90EE90",
    "Dark Green": "#006400",
    "Light Pink": "#FFB6C1",
    "Hot Pink": "#FF69B4",
    Copper: "#B87333",
    "Dark Beige": "#D8B89E",
    "Dark Fuchsia": "#8C006A",
    "Dark Olive": "#556B2F",
    Kiwi: "#8EE53F",
    Kurkumi: "#F4A300",
    Linen: "#FAF0E6",
    Melon: "#FDBCB4",
    "Of White": "#F8F8FF",
    Petroli: "#1D4459",
    "Rose Gold": "#B76E79",
    Simo: "#9E7B77",
    Tiffany: "#0ABAB5",
    Tutti: "#A2D5C6",
    Vinous: "#9E1B32",
  };

  // ✅ Normalize product/variant structure
  const getProductData = (item) => {
    if (item?.productId && item?.variant) {
      return { product: item.productId, variant: item.variant };
    }
    if (Array.isArray(item?.variants) && item.variants.length > 0) {
      return { product: item, variant: item.variants[0] };
    }
    if (item?.variant) {
      return { product: item, variant: item.variant };
    }
    return { product: item, variant: null };
  };

  // ✅ Extract list (works for products.products || wishlist array || plain array)
  const productList =
    products?.products || products?.wishList || products || [];

  const handleAddtoCart = async (product, variant) => {
    if (!variant || !variant._id) {
      toast.error("Please select a variant");
      return;
    }

    const itemId = variant._id;
    
    try {
      // Set loading state for this specific item
      setLoadingCartItems(prev => ({ ...prev, [itemId]: true }));

      const cartItem = location?.pathname.startsWith("/MyWishlists")
        ? { productId: product?.productId?._id, variantId: variant._id, quantity: 1 }
        : { productId: product?._id, variantId: variant._id, quantity: 1 };

      const getAuthentication = localStorage.getItem("bianca_web_token");
      await dispatch(addCart(cartItem));
      dispatch(setScreenState("Cart"));
      dispatch(getCart());
    } catch (error) {
      console.error("Add to cart error:", error);
      toast.error(error?.message || "Something went wrong");
    } finally {
      // Clear loading state regardless of success/error
      setLoadingCartItems(prev => ({ ...prev, [itemId]: false }));
    }
  };

  const addToWishlist = async (product, variant) => {
    if (!variant || !variant._id) {
      toast.error("Invalid variant");
      return;
    }

    const itemId = variant._id;

    try {
      if (isUserLoggedIn) {
        // Set loading state for wishlist operation
        setLoadingWishlistItems(prev => ({ ...prev, [itemId]: true }));

        // 🔹 Optimistic UI update
        setWishlistStatus((prev) => ({
          ...prev,
          [variant._id]: !prev[variant._id],
        }));

        const result = await dispatch(
          wishCart({
            productId: product,
            variantId: variant._id,
          })
        );
        dispatch(wishListCart());
        if (result?.error) {
          // rollback if API fails
          setWishlistStatus((prev) => ({
            ...prev,
            [variant._id]: !prev[variant._id],
          }));
          toast.error(result?.message || "Failed to update wishlist");
        } else {
          toast.success(
            wishlistStatus[variant._id]
              ? "Removed from Wishlist"
              : "Added to Wishlist"
          );
        }
      } else {
        navigate("*");
      }
    } catch (error) {
      console.error(error?.message);
      toast.error("Failed to update wishlist");
    } finally {
      // Clear loading state
      setLoadingWishlistItems(prev => ({ ...prev, [itemId]: false }));
    }
  };

  const handleRemoveWishlist = async (product, variant) => {
    if (!product?._id || !variant?._id) {
      toast.error("Invalid product or variant");
      return;
    }

    const itemId = variant._id;

    try {
      // Set loading state for this specific item
      setLoadingWishlistItems(prev => ({ ...prev, [itemId]: true }));

      // 🔹 Instant UI update
      setWishlistStatus((prev) => ({
        ...prev,
        [variant._id]: false,
      }));

      await dispatch(
        wishCart({
          productId: product._id,
          variantId: variant._id,
        })
      );

      // Refresh wishlist from server (optional)
      const payload = { page: 1, pageSize: 50 };
      await dispatch(wishListCart({ payload }));

      toast.success("Removed from Wishlist");
    } catch (error) {
      console.error("Remove wishlist error:", error);
      toast.error("Failed to remove from Wishlist");
    } finally {
      // Clear loading state regardless of success/error
      setLoadingWishlistItems(prev => ({ ...prev, [itemId]: false }));
    }
  };

  // Small loader component
  const SmallLoader = () => (
    <div className="small-loader">
      <div className="spinner"></div>
    </div>
  );

  // Small loader for wishlist (can be different style if needed)
  const SmallWishlistLoader = () => (
    <div className="small-loader wishlist-loader">
      <div className="spinner"></div>
    </div>
  );

  return (
    <>
      {loading
        ? // 🔹 Skeleton Loader
        Array.from({ length: 4 }).map((_, i) => (
          <div
            className={
              classType === "col-medium"
                ? "col-auto"
                : classType === "col-large"
                  ? "col-lg-4 col-md-4 mb-md-0 mb-4"
                  : classType === "col-small"
                    ? "col-lg-3 col-md-4 mb-4"
                    : ""
            }
            key={i}
          >
            <div className="productcomman animate-pulse">
              <div
                className="productcommanimg mb-2 bg-light"
                style={{ height: 200 }}
              />
              <div className="productcommandetails">
                <div className="h-4 bg-light rounded mb-2 w-75" />
                <div className="h-4 bg-light rounded mb-2 w-50" />
                <div className="h-4 bg-light rounded w-25" />
              </div>
            </div>
          </div>
        ))
        : // 🔹 Actual Products
        productList.map((item) => {
          const { product, variant } = getProductData(item);
          const imageUrl =
            variant?.images?.[0]?.url || "/assets/img/dummy.jpg";

          // ✅ Wishlist state from API or local state
          const isWishlisted =
            variant?.isAddedInWishList === true ||
            (Array.isArray(product?.wishlists) &&
              product.wishlists.length > 0) ||
            wishlistStatus[variant?._id] === true;

          const isAddingToCart = loadingCartItems[variant?._id] || false;
          const isWishlistLoading = loadingWishlistItems[variant?._id] || false;

          return (
            <div
              className={
                classType === "col-medium"
                  ? "col-auto py-3"
                  : classType === "col-large"
                    ? "col-lg-4 col-md-4 mb-md-0 mb-4"
                    : classType === "col-small"
                      ? "col-lg-3 col-md-4 mb-4"
                      : ""
              }
              key={product._id}
            >
              <div className="productcomman">
                <div className="productcommanimg mb-2">
                  <img
                    src={imageUrl}
                    alt={product?.name_en || item?.name_en}
                  />
                  {location?.pathname.startsWith("/MyWishlists") ? (
                    <a className="favicon">
                      {isWishlistLoading ? (
                        <SmallWishlistLoader />
                      ) : (
                        <img
                          src={"/assets/img/deletebtn.png"}
                          alt="wishlist"
                          onClick={() => handleRemoveWishlist(product, variant)}
                          style={{ cursor: "pointer" }}
                        />
                      )}
                    </a>
                  ) : (
                    <a className="favicon">
                      {isWishlistLoading ? (
                        <SmallWishlistLoader />
                      ) : (
                        <img
                          src={
                            isWishlisted
                              ? "/assets/img/liked.png"
                              : "/assets/img/heart.png"
                          }
                          alt="wishlist"
                          onClick={() => addToWishlist(item?._id, variant)}
                          style={{ cursor: "pointer" }}
                        />
                      )}
                    </a>
                  )}
                </div>
                <div className="productcommandetails">
                  {/* 🔹 Colors */}
                  <div className="colorboxes d-flex align-items-center mb-2">
                    {(product?.allCombinations || item?.allCombinations || [])
                      ?.filter((c) => c?.attributeId?.name_en === "Colour")
                      ?.slice(0, 3) // show only first 3
                      ?.map((c) => (
                        <div
                          key={c._id}
                          className="cb_cmn"
                          title={c?.valueId?.name_en}
                          style={{
                            backgroundColor:
                              COLOUR_MAP[c?.valueId?.name_en] || "#CCCCCC", // fallback grey
                            border: "1px solid #ddd",
                          }}
                        />
                      ))}

                    {/* Show +X more if exceeds 3 */}
                    {(
                      product?.allCombinations || item?.allCombinations
                    )?.filter((c) => c?.attributeId?.name_en === "Colour")
                      .length > 3 && (
                        <span className="ms-2">
                          +
                          {(
                            product?.allCombinations || item?.allCombinations
                          )?.filter((c) => c?.attributeId?.name_en === "Colour")
                            .length - 3}{" "}
                          more
                        </span>
                      )}
                  </div>

                  {/* 🔹 Product Name */}
                  <Link to={`/Product/${product?._id || item?._id}`}>
                    <div className="productname">
                      {product?.name_en || item?.name_en
                        ? (product?.name_en || item?.name_en).length > 23
                          ? (product?.name_en || item?.name_en).slice(0, 23) +
                          "..."
                          : product?.name_en || item?.name_en
                        : ""}
                    </div>
                  </Link>

                  {/* 🔹 Price */}
                  <div className="productprice mb-2">
                    {variant?.discountPrice || item?.discountPrice ? (
                      <>
                        <span className="text-decoration-line-through me-2">
                          {currency === 'Saudi Arabia'
                            ? 'SAR'
                            : currency === 'Qatar'
                              ? 'QAR'
                              : currency === 'United Arab Emirates'
                                ? 'AED'
                                : currency === 'United States'
                                  ? '$'
                                  : '$'}{Math.floor(variant?.price || item?.price)}
                        </span>
                        <span className="fw-bold text-danger">
                          {currency === 'Saudi Arabia'
                            ? 'SAR'
                            : currency === 'Qatar'
                              ? 'QAR'
                              : currency === 'United Arab Emirates'
                                ? 'AED'
                                : currency === 'United States'
                                  ? '$'
                                  : '$'}
                          {Math.floor(
                            variant?.totalPrice || item?.price
                          )}
                        </span>
                      </>
                    ) : (
                      <span>
                        {currency === 'Saudi Arabia'
                          ? 'SAR'
                          : currency === 'Qatar'
                            ? 'QAR'
                            : currency === 'United Arab Emirates'
                              ? 'AED'
                              : currency === 'United States'
                                ? '$'
                                : '$'}{Math.floor(variant?.price || item?.price)}
                      </span>
                    )}
                  </div>

                  {/* 🔹 Add to Cart */}
                  <button
                    className="addtocart"
                    onClick={() => handleAddtoCart(item, variant)}
                    disabled={
                      !variant || 
                      !variant._id || 
                      variant?.isAddedInCart || 
                      isLoading || 
                      isAddingToCart
                    }
                  >
                    {isAddingToCart ? (
                      <SmallLoader />
                    ) : (
                      <>
                        <img src="/assets/img/bag.png" alt="bag" />{" "}
                        {variant?.isAddedInCart ? "ADDED TO CART" : "ADD TO CART"}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
    </>
  );
};

export default Products;