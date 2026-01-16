import React, { useState, useEffect, useMemo, useCallback, memo } from "react";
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
import i18next, { t } from "i18next";
import { COLOUR_MAP } from "./color";

const Products = memo(({ classType, products, loading }) => {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const [wishlistStatus, setWishlistStatus] = useState({});
  const [loadingCartItems, setLoadingCartItems] = useState({});
  const [loadingWishlistItems, setLoadingWishlistItems] = useState({});
  const [loadingBuyNowItems, setLoadingBuyNowItems] = useState({});
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedVariants, setSelectedVariants] = useState({});

  const { isUserLoggedIn, isLoading } = useSelector((state) => ({
    isUserLoggedIn: state?.commonSlice?.isUserLoggedIn,
    isLoading: state?.commonSlice?.isLoading,
  }));

  // State to track user country for re-rendering when currency changes
  const [userCountry, setUserCountry] = useState(() => {
    return localStorage.getItem("userCountry") || "United States";
  });
console.log(userCountry)
  // Listen for localStorage changes when currency is updated
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === "userCountry") {
        setUserCountry(e.newValue || "United States");
      }
    };

    // Also listen for custom currency change events
    const handleCurrencyChange = () => {
      const newCountry = localStorage.getItem("userCountry") || "United States";
      setUserCountry(newCountry);
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("currencyChanged", handleCurrencyChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("currencyChanged", handleCurrencyChange);
    };
  }, []);

  // Helper function to get currency symbol based on country
  const getCurrencySymbol = useCallback((country) => {
    const currencySymbols = {
      "Saudi Arabia": "SAR",
      "United States": "$",
      "United Arab Emirates": "AED",
      "Qatar": "QAR",
      "Kuwait": "KWD",
      "Oman": "OMR",
      "United Kingdom": "£"
    };
    return currencySymbols[country] || "$";
  }, []);

  // Memoized function to get available colors from variants
  const getAvailableColors = useCallback((product) => {
    // Prioritize variants (plural) array over variant (singular) to get all colors
    // For wishlist items, use product.variant (singular) only if variants array doesn't exist
    const variants = (product?.variants && Array.isArray(product.variants) && product.variants.length > 0)
      ? product.variants
      : (product?.variant ? [product.variant] : []);

    if (!variants || variants.length === 0) return [];

    const colors = variants.map(variant => {
      if (!variant?.combination || !Array.isArray(variant.combination)) return null;

      const colorCombination = variant.combination.find(
        comb => comb?.attributeId?.name_en &&
          (comb.attributeId.name_en.toLowerCase() === "color" ||
            comb.attributeId.name_en.toLowerCase() === "colour")
      );
      return colorCombination && colorCombination.valueId ? {
        name: colorCombination.valueId.name_en,
        valueId: colorCombination.valueId._id,
        combination: colorCombination
      } : null;
    }).filter(Boolean);

    return [...new Map(colors.map(item => [item.name, item])).values()];
  }, []);

  // Memoized function to get available sizes for selected color
  const getAvailableSizes = useCallback((product, selectedColor) => {
    // Prioritize variants (plural) array over variant (singular) to get all sizes
    // For wishlist items, use product.variant (singular) only if variants array doesn't exist
    const variants = (product?.variants && Array.isArray(product.variants) && product.variants.length > 0)
      ? product.variants
      : (product?.variant ? [product.variant] : []);

    if (!variants || variants.length === 0) return [];

    if (!selectedColor) {
      // If no color selected, return all unique sizes
      const allSizes = variants.map(variant => {
        if (!variant?.combination || !Array.isArray(variant.combination)) return null;
        const sizeCombination = variant.combination.find(
          comb => comb?.attributeId?.name_en &&
            comb.attributeId.name_en.toLowerCase() === "size"
        );
        return sizeCombination && sizeCombination.valueId ? {
          name: sizeCombination.valueId.name_en,
          valueId: sizeCombination.valueId._id,
          variant: variant,
          combination: sizeCombination
        } : null;
      }).filter(Boolean);

      return [...new Map(allSizes.map(item => [item.name, item])).values()];
    }

    // If color selected, return sizes for that color only
    const sizes = variants
      .filter(variant => {
        if (!variant?.combination || !Array.isArray(variant.combination)) return false;
        const colorCombination = variant.combination.find(
          comb => comb?.attributeId?.name_en &&
            (comb.attributeId.name_en.toLowerCase() === "color" ||
              comb.attributeId.name_en.toLowerCase() === "colour")
        );
        return colorCombination?.valueId?.name_en === selectedColor;
      })
      .map(variant => {
        if (!variant?.combination || !Array.isArray(variant.combination)) return null;
        const sizeCombination = variant.combination.find(
          comb => comb?.attributeId?.name_en &&
            comb.attributeId.name_en.toLowerCase() === "size"
        );
        return sizeCombination && sizeCombination.valueId ? {
          name: sizeCombination.valueId.name_en,
          valueId: sizeCombination.valueId._id,
          variant: variant,
          combination: sizeCombination
        } : null;
      })
      .filter(Boolean);

    return [...new Map(sizes.map(item => [item.name, item])).values()];
  }, []);

  // Get first available variant based on selections
  const getFirstAvailableVariant = (product, selectedColor, selectedSize) => {
    // Prioritize variants (plural) array over variant (singular) to get all variants
    // For wishlist items, use product.variant (singular) only if variants array doesn't exist
    const variants = (product?.variants && Array.isArray(product.variants) && product.variants.length > 0)
      ? product.variants
      : (product?.variant ? [product.variant] : []);

    if (!variants || variants.length === 0) return null;

    // If both color and size are selected, find exact match
    if (selectedColor && selectedSize) {
      const exactVariant = variants.find(variant => {
        if (!variant?.combination || !Array.isArray(variant.combination)) return false;
        const hasColor = variant.combination.some(
          comb => comb?.attributeId?.name_en &&
            (comb.attributeId.name_en.toLowerCase() === "color" ||
              comb.attributeId.name_en.toLowerCase() === "colour") &&
            comb.valueId?.name_en === selectedColor
        );
        const hasSize = variant.combination.some(
          comb => comb?.attributeId?.name_en &&
            comb.attributeId.name_en.toLowerCase() === "size" &&
            comb.valueId?.name_en === selectedSize
        );
        return hasColor && hasSize;
      });
      if (exactVariant) return exactVariant;
    }

    // If only color is selected, return first variant with that color
    if (selectedColor) {
      const colorVariant = variants.find(variant => {
        if (!variant?.combination || !Array.isArray(variant.combination)) return false;
        const hasColor = variant.combination.some(
          comb => comb?.attributeId?.name_en &&
            (comb.attributeId.name_en.toLowerCase() === "color" ||
              comb.attributeId.name_en.toLowerCase() === "colour") &&
            comb.valueId?.name_en === selectedColor
        );
        return hasColor;
      });
      if (colorVariant) return colorVariant;
    }

    // If only size is selected, return first variant with that size
    if (selectedSize) {
      const sizeVariant = variants.find(variant => {
        if (!variant?.combination || !Array.isArray(variant.combination)) return false;
        const hasSize = variant.combination.some(
          comb => comb?.attributeId?.name_en &&
            comb.attributeId.name_en.toLowerCase() === "size" &&
            comb.valueId?.name_en === selectedSize
        );
        return hasSize;
      });
      if (sizeVariant) return sizeVariant;
    }

    // If no selection, return first available variant
    return variants.length > 0 ? variants[0] : null;
  };

  // Memoized color selection handler
  const handleColorSelect = useCallback((productId, color, product) => {
    const availableSizes = getAvailableSizes(product, color);
    const selectedVariant = getFirstAvailableVariant(product, color, null);

    setSelectedVariants(prev => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        selectedColor: color,
        selectedSize: availableSizes.length > 0 ? availableSizes[0].name : null,
        selectedVariant: selectedVariant
      }
    }));
  }, [getAvailableSizes]);

  // Memoized size selection handler
  const handleSizeSelect = useCallback((productId, size, product, selectedColor) => {
    const selectedVariant = getFirstAvailableVariant(product, selectedColor, size);

    setSelectedVariants(prev => ({
      ...prev,
      [productId]: {
        ...prev[productId],
        selectedSize: size,
        selectedVariant: selectedVariant
      }
    }));
  }, []);

  const handleAddtoCart = async (product, variant = null) => {
    // For wishlist items, we need to extract the correct IDs
    const isWishlistPage = location?.pathname.startsWith("/MyWishlists");

    let productId, finalVariant, actualProduct;

    if (isWishlistPage) {
      // For wishlist items: product has structure { productId: {...}, variant: {...} }
      productId = product?.productId?._id;
      finalVariant = variant || product?.variant;
      actualProduct = product; // Keep the original product object for removal
    } else {
      // For regular products
      productId = product?._id;
      const selectedVariant = selectedVariants[productId];
      finalVariant = variant || selectedVariant?.selectedVariant;

      // If no variant selected, try to get first available variant
      if (!finalVariant && product?.variants && product.variants.length > 0) {
        finalVariant = product.variants[0];
      }
      actualProduct = product;
    }

    if (!finalVariant || !finalVariant._id) {
      toast.error(t("No variants available for this product"));
      return;
    }

    const itemId = finalVariant._id;

    try {
      setLoadingCartItems((prev) => ({ ...prev, [itemId]: true }));

      const cartItem = isWishlistPage
        ? {
          productId: product?.productId?._id,
          variantId: finalVariant._id,
          quantity: 1
        }
        : {
          productId: productId,
          variantId: finalVariant._id,
          quantity: 1
        };

      await dispatch(addCart(cartItem));
      dispatch(setScreenState("Cart"));
      dispatch(getCart());

      // If on wishlist page, remove from wishlist after adding to cart
      if (isWishlistPage) {
        // Pass the correct product and variant objects for removal
        await handleRemoveWishlist(actualProduct, finalVariant);
      }
    } catch (error) {
      console.error("Add to cart error:", error);
      toast.error(error?.message || t("Something went wrong"));
    } finally {
      setLoadingCartItems((prev) => ({ ...prev, [itemId]: false }));
    }
  };

  // Handle Buy Now functionality
  const handleBuyNow = async (product, variant = null) => {
    const productId = product?._id || product?.productId?._id;
    const selectedVariant = selectedVariants[productId];

    // Use passed variant if available, otherwise use selected variant, otherwise use first available variant
    let finalVariant = variant || selectedVariant?.selectedVariant;

    // If no variant selected, try to get first available variant
    if (!finalVariant && product?.variants && product.variants.length > 0) {
      finalVariant = product.variants[0];
    }

    if (!finalVariant || !finalVariant._id) {
      toast.error(t("No variants available for this product"));
      return;
    }

    const itemId = finalVariant._id;

    try {
      setLoadingBuyNowItems((prev) => ({ ...prev, [itemId]: true }));

      const cartItem = location?.pathname.startsWith("/MyWishlists")
        ? {
          productId: product?.productId?._id,
          variantId: finalVariant._id,
          quantity: 1
        }
        : {
          productId: productId,
          variantId: finalVariant._id,
          quantity: 1
        };

      // Add to cart first
      await dispatch(addCart(cartItem));
      dispatch(setScreenState("Cart"));
      dispatch(getCart());

      // Then navigate to cart page
      navigate("/Cart");

      // If on wishlist page, remove from wishlist after adding to cart
      if (location?.pathname.startsWith("/MyWishlists")) {
        await handleRemoveWishlist(product, finalVariant);
      }
    } catch (error) {
      console.error("Buy Now error:", error);
      toast.error(error?.message || t("Something went wrong"));
    } finally {
      setLoadingBuyNowItems((prev) => ({ ...prev, [itemId]: false }));
    }
  };

  // Check if product has any variants available
  const hasAvailableVariants = (product) => {
    // For wishlist items, check product.variant (singular)
    // For regular products, check product.variants (plural)
    return (product?.variant && Object.keys(product.variant).length > 0) ||
      (product?.variants && product.variants.length > 0);
  };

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

  const handleRemoveWishlist = async (product, variant) => {
    // Handle different product structures
    let productId, variantId;

    if (location?.pathname.startsWith("/MyWishlists")) {
      // For wishlist items: product has structure { productId: {...}, variant: {...} }
      productId = product?.productId?._id;
      variantId = variant?._id;
    } else {
      // For regular products
      productId = product?._id;
      variantId = variant?._id;
    }

    if (!productId || !variantId) {
      console.error("Invalid IDs for removal:", { productId, variantId, product, variant });
      toast.error(t("Invalid product or variant"));
      return;
    }

    try {
      setLoadingWishlistItems((prev) => ({ ...prev, [variantId]: true }));

      setWishlistStatus((prev) => ({
        ...prev,
        [variantId]: false,
      }));

      await dispatch(
        wishCart({
          productId: productId,
          variantId: variantId,
        })
      );

      const payload = { page: 1, pageSize: 50 };
      await dispatch(wishListCart({ payload }));

      toast.success(t("Removed from Wishlist"));
    } catch (error) {
      console.error("Remove wishlist error:", error);
      toast.error(t("Failed to remove from Wishlist"));
    } finally {
      setLoadingWishlistItems((prev) => ({ ...prev, [variantId]: false }));
    }
  };

  // Memoized product list computation
  const productList = useMemo(() =>
    products?.products || products?.wishList || products || [],
    [products]
  );

  const SmallLoader = () => (
    <div className="small-loader">
      <div className="spinner"></div>
    </div>
  );

  const SmallWishlistLoader = () => (
    <div className="small-loader wishlist-loader">
      <div className="spinner"></div>
    </div>
  );

  const addToWishlist = async (product, variant) => {
    if (!variant || !variant._id) {
      toast.error(t("Invalid variant"));
      return;
    }

    const itemId = variant._id;

    try {
      if (isUserLoggedIn) {
        setLoadingWishlistItems((prev) => ({ ...prev, [itemId]: true }));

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
          setWishlistStatus((prev) => ({
            ...prev,
            [variant._id]: !prev[variant._id],
          }));
          toast.error(result?.message || t("Failed to update wishlist"));
        } else {
          toast.success(
            wishlistStatus[variant._id]
              ? t("Removed from Wishlist")
              : t("Added to Wishlist")
          );
        }
      } else {
        navigate("*");
      }
    } catch (error) {
      console.error(error?.message);
      toast.error(t("Failed to update wishlist"));
    } finally {
      setLoadingWishlistItems((prev) => ({ ...prev, [itemId]: false }));
    }
  };

  return (
    <>
      {loading
        ? Array.from({ length: 4 }).map((_, i) => (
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
        : productList.map((item) => {
          const { product, variant } = getProductData(item);
          const productId = product?._id || item?._id;
          const selectedVariant = selectedVariants[productId] || {};
          const imageUrl =
            variant?.images?.[0]?.url || "/assets/img/dummy.jpg";

          const isWishlisted =
            variant?.isAddedInWishList === true ||
            (Array.isArray(product?.wishlists) && product.wishlists.length > 0) ||
            wishlistStatus[variant?._id] === true;

          const isAddingToCart = loadingCartItems[variant?._id] || false;
          const isWishlistLoading = loadingWishlistItems[variant?._id] || false;
          const isBuyNowLoading = loadingBuyNowItems[selectedVariant.selectedVariant?._id] || loadingBuyNowItems[item.variants?.[0]?._id] || false;

          // Get available colors and sizes
          const availableColors = getAvailableColors(item);
          const availableSizes = getAvailableSizes(item, selectedVariant.selectedColor);
          const hasVariants = hasAvailableVariants(item);

          return (
            <div
              className={
                classType === "col-medium"
                  ? "col-6 col-sm-4 col-md-3 col-lg-2 py-3"
                  : classType === "col-large"
                    ? "col-6 col-sm-4 col-md-3 col-lg-2 mb-4" // This gives 6 cards on lg screens (12/2=6)
                    : classType === "col-small"
                      ? "col-6 col-md-4 col-lg-3 mb-4"
                      : "col-6 col-md-4 col-lg-2 mb-4"
              }
              key={productId}
            >
              <div className="productcomman">
                <div className="productcommanimg mb-2">
                  <img
                    src={imageUrl}
                    alt={product?.name_en || item?.name_en}
                    loading="lazy"
                    decoding="async"
                    style={{ maxWidth: '100%', height: '100%' }}
                  />
                  {location?.pathname.startsWith("/MyWishlists") ? (
                    <a className="favicon">
                      {isWishlistLoading ? (
                        <SmallWishlistLoader />
                      ) : (
                        <img
                          src={"/assets/img/deletebtn.png"}
                          alt={t("Remove from wishlist")}
                          onClick={() => handleRemoveWishlist(item, variant)}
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
                          alt={t("wishlist")}
                          onClick={() => addToWishlist(item?._id, variant)}
                          style={{ cursor: "pointer" }}
                        />
                      )}
                    </a>
                  )}
                </div>

                <div className="productcommandetails">
                  <div className="colorboxes d-flex align-items-center mb-2">
                    {availableColors.slice(0, 3).map((color, index) => (
                      <div
                        key={index}
                        className="cb_cmn"
                        title={t(color.name)}
                        style={{
                          backgroundColor: COLOUR_MAP[color.name] || "#CCCCCC",
                          border: "1px solid #ddd",
                        }}
                      />
                    ))}

                    {availableColors.length > 3 && (
                      <span className="ms-2">
                        +{availableColors.length - 3} {t("more")}
                      </span>
                    )}
                  </div>

                  <Link to={`/Product/${productId}`}>
                    <div className="productname">
                      {(
                        i18next.language === "ar"
                          ? product?.name_ar || item?.name_ar
                          : product?.name_en || item?.name_en
                      )?.length > 23
                        ? (
                          i18next.language === "ar"
                            ? product?.name_ar || item?.name_ar
                            : product?.name_en || item?.name_en
                        ).slice(0, 23) + "..."
                        : i18next.language === "ar"
                          ? product?.name_ar || item?.name_ar
                          : product?.name_en || item?.name_en || ""}

                    </div>
                  </Link>

                  <div className="productprice mb-2">
                    {variant?.discountPrice || item?.discountPrice ? (
                      <>
                        <span className="text-decoration-line-through me-2">
                          {getCurrencySymbol(userCountry)} {" "}
                          {Math.floor(variant?.price || item?.price)}
                        </span>
                        <span className="fw-bold text-danger">
                          {getCurrencySymbol(userCountry)} {" "}
                          {Math.floor(variant?.totalPrice || item?.price)}
                        </span>
                      </>
                    ) : (
                      <span>
                        {getCurrencySymbol(userCountry)} {" "}
                        {Math.floor(variant?.price || item?.price)}
                      </span>
                    )}
                  </div>

                  <button
                    className="addtocart"
                    dir="ltr"
                    onClick={
                      location?.pathname.startsWith("/MyWishlists")
                        ? () => handleAddtoCart(item, variant)
                        : () => setSelectedProduct(item)
                    }
                    {...(!location?.pathname.startsWith("/MyWishlists") && {
                      "data-bs-toggle": "modal",
                      "data-bs-target": `#addtocard-${productId}`,
                    })}
                  >
                    {isAddingToCart ? (
                      <SmallLoader />
                    ) : (
                      <>
                        <img src="/assets/img/bag.png" alt="bag" />{" "}
                        {variant?.isAddedInCart
                          ? t("ADDED TO CART")
                          : t("ADD TO CART")}
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* DYNAMIC MODAL */}
              <div
                className="modal fade addtocartmodal"
                id={`addtocard-${productId}`}
                tabIndex={-1}
                aria-labelledby="exampleModalLabel"
                aria-hidden="true"
              >
                <div className="modal-dialog modal-dialog-centered">
                  <div className="modal-content">
                    <div className="modal-body position-relative">
                      <button
                        type="button"
                        className="btn-close"
                        data-bs-dismiss="modal"
                        aria-label="Close"
                      ></button>
                      <div className="row">
                        <div className="col-md-10 mb-4">
                          <div className="modalhead">
                            <h2>{t('Choose Below Option')}</h2>
                            <p>
                              {t('Choose your desired colors and the perfect size.')}
                            </p>
                          </div>
                        </div>

                        {/* Select Color - Optional */}
                        <div className="col-md-12 mb-3 border-bottom pb-3">
                          <div className="cartoptionhead">
                            {t('Select Color')} {availableColors.length > 0 && ""}
                          </div>
                          <div className="row flex-nowrap px-2">
                            {availableColors.length > 0 ? (
                              <>
                                {availableColors.map((color, idx) => (
                                  <div className="col-auto px-1" key={idx}>
                                    <button
                                      type="button"
                                      className={`cartcolor ${selectedVariant.selectedColor === color.name ? 'selected' : ''}`}
                                      title={color.name}
                                      onClick={() => handleColorSelect(productId, color.name, item)}
                                      style={{
                                        backgroundColor: COLOUR_MAP[color.name] || "#CCCCCC",
                                        border: selectedVariant.selectedColor === color.name ? "2px solid #000" : "1px solid #ddd",
                                        width: 30,
                                        height: 30,
                                        borderRadius: "50%",
                                        cursor: "pointer"
                                      }}
                                    />
                                  </div>
                                ))}
                              </>
                            ) : (
                              null
                            )}
                          </div>
                          {selectedVariant.selectedColor && (
                            <div className="mt-2 text-success">
                              {t('Selected')}: {selectedVariant.selectedColor}
                            </div>
                          )}
                        </div>

                        {/* Select Size - Optional */}
                        <div className="col-md-12 mb-3">
                          <div className="cartoptionhead">
                            {t('Select Size')} {availableSizes.length > 0 && ""}
                          </div>
                          <div className="row flex-nowrap px-2">
                            {availableSizes.length > 0 ? (
                              availableSizes.map((size, idx) => (
                                <div className="col-auto px-1" key={idx}>
                                  <button
                                    type="button"
                                    className={`selectsizee ${selectedVariant.selectedSize === size.name ? 'selected' : ''}`}
                                    onClick={() => handleSizeSelect(productId, size.name, item, selectedVariant.selectedColor)}
                                    style={{
                                      minWidth: 40,
                                      height: 34,
                                      lineHeight: "34px",
                                      textAlign: "center",
                                      borderRadius: 8,
                                      border: selectedVariant.selectedSize === size.name ? "2px solid #000" : "1px solid #ddd",
                                      background: selectedVariant.selectedSize === size.name ? "#f0f0f0" : "#fff",
                                      cursor: "pointer"
                                    }}
                                  >
                                    {size.name}
                                  </button>
                                </div>
                              ))
                            ) : (
                              null
                            )}
                          </div>
                          {selectedVariant.selectedSize && (
                            <div className="mt-2 text-success">
                              {t('Selected')}: {selectedVariant.selectedSize}
                            </div>
                          )}
                        </div>

                        {/* Footer Buttons */}
                        <div className="col-md-12 mb-4" dir="ltr">
                          <div className="row">
                            <div className="col-md-6 mb-2">
                              <button
                                type="button"
                                onClick={() => handleAddtoCart(item)}
                                className="authbtns1"
                                data-bs-dismiss="modal"
                              // disabled={!hasVariants || loadingCartItems[selectedVariant.selectedVariant?._id] || loadingCartItems[item.variants[0]?._id]}
                              >
                                {loadingCartItems[selectedVariant.selectedVariant?._id] || loadingCartItems[item.variants?.[0]?._id] ? (
                                  <SmallLoader />
                                ) : (
                                  t("ADD TO CART")
                                )}
                              </button>
                            </div>
                            <div className="col-md-6">
                              <button
                                type="button"
                                className="authbtns2"
                                onClick={() => handleBuyNow(item)}
                                data-bs-dismiss="modal"
                                disabled={!hasVariants || isBuyNowLoading}
                              >
                                {isBuyNowLoading ? (
                                  <SmallLoader />
                                ) : (
                                  t("BUY NOW")
                                )}
                              </button>
                            </div>
                          </div>
                        </div>

                        {!hasVariants && (
                          <div className="col-md-12 mb-3">
                            <div className="alert alert-warning text-center">
                              {t('No variants available for this product')}
                            </div>
                          </div>
                        )}

                        <div className="col-md-12 mb-2 text-center">
                          <div className="needhelp">
                            {t('Need Help?')} <a className=""
                              href="https://wa.me/96597698498?text=Hello%20there!%20I%20would%20like%20to%20know%20more%20about%20your%20services."
                              target="_blank"
                              rel="noreferrer">{t('WhatsApp')}</a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
    </>
  );
});

Products.displayName = 'Products';

export default Products;