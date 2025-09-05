import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { addCart, getCart, wishCart, wishListCart } from "../../app/serviceSlices/commonSlice";

const Products = ({ classType, products, loading }) => {
  const dispatch = useDispatch();
  const location = useLocation()
  const navigate = useNavigate();
  const [wishlistStatus, setWishlistStatus] = useState({});

  // ✅ Normalize product/variant structure
 // ✅ Normalize product/variant structure
const getProductData = (item) => {
  // Wishlist API → { productId, variant }
  if (item?.productId && item?.variant) {
    return { product: item.productId, variant: item.variant };
  }

  // Normal Product API → { variants: [] }
  if (Array.isArray(item?.variants) && item.variants.length > 0) {
    return { product: item, variant: item.variants[0] }; // 👈 pick first variant
  }

  // Single variant (old structure)
  if (item?.variant) {
    return { product: item, variant: item.variant };
  }

  // Fallback
  return { product: item, variant: null };
};



  // ✅ Extract list (works for products.products || wishlist array || plain array)
  const productList = products?.products || products?.wishList || products || [];

  const handleAddtoCart = async (product, variant) => {
    if (!variant || !variant._id) {
      toast.error("Please select a variant");
      return;
    }

    try {
      const cartItem = {
        productId: product?._id,
        variantId: variant._id,
        quantity: 1,
      };

      const getAuthentication = localStorage.getItem("bianca_web_token");

      if (getAuthentication) {
        await dispatch(addCart(cartItem));
        dispatch(getCart());
        toast.success("Added to cart successfully!");
      } else {
        navigate("/Authentication");
      }
    } catch (error) {
      console.error("Add to cart error:", error);
      toast.error(error?.message || "Something went wrong");
    }
  };

  const addToWishlist = async (product, variant) => {
    if (!variant || !variant._id) {
      toast.error("Please select a variant");
      return;
    }

    try {
      const getAuthentication = localStorage.getItem("bianca_web_token");
      if (getAuthentication) {
        setWishlistStatus((prev) => ({
          ...prev,
          [variant._id]: !prev[variant._id],
        }));

        const result = await dispatch(
          wishCart({
            productId: product?._id,
            variantId: variant._id,
          })
        );

        if (result?.error) {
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
        navigate("/Authentication");
      }
    } catch (error) {
      console.log(error?.message);
      setWishlistStatus((prev) => ({
        ...prev,
        [variant._id]: !prev[variant._id],
      }));
      toast.error("Failed to update wishlist");
    }
  };
    const handleRemoveWishlist = async (product, variant) => {
    if (!product?._id || !variant?._id) {
      toast.error("Invalid product or variant");
      return;
    }

    try {
      await dispatch(
        wishCart({
          productId: product._id,
          variantId: variant._id,
        })
      );

      // Refresh wishlist after removal
      const payload = { page: 1, pageSize: 50 };
      await dispatch(wishListCart({ payload }));

      toast.success("Removed from Wishlist");
    } catch (error) {
      console.error("Remove wishlist error:", error);
      toast.error("Failed to remove from Wishlist");
    }
  };

  return (
    <>
      {loading ? (
        // 🔹 Skeleton Loader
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
      ) : (
        // 🔹 Actual Products
        productList.map((item) => {
          const { product, variant } = getProductData(item);
          const imageUrl = variant?.images?.[0]?.url || "/assets/img/dummy.jpg";

          // ✅ Wishlist state from API or local state
          const isWishlisted =
            variant?.isAddedInWishList !== undefined
              ? variant.isAddedInWishList
              : variant?._id
              ? wishlistStatus[variant._id]
              : false;
console.log(item?.name_en)
          return (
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
              key={product._id}
            >
              <div className="productcomman">
                <div className="productcommanimg mb-2">
                  <img src={imageUrl} alt={product?.name_en || item?.name_en } />
                    {
                location?.pathname.startsWith('/MyWishlists') ? (
    <a className="favicon">
                    <img
                      src={
                        
                          "/assets/img/deletebtn.png"
                          
                      }
                      alt="wishlist"
                      onClick={() => handleRemoveWishlist(product, variant)}
                      style={{ cursor: "pointer" }}
                    />
                  </a>              
                ):(
    <a className="favicon">
                    <img
                      src={
                        isWishlisted
                          ? "/assets/img/liked.png"
                          : "/assets/img/heart.png"
                      }
                      alt="wishlist"
                      onClick={() => addToWishlist(product, variant)}
                      style={{ cursor: "pointer" }}
                    />
                  </a>
                )}
                </div>
                <div className="productcommandetails">
                  {/* 🔹 Colors */}
                  <div className="colorboxes d-flex align-items-center mb-2">
                    {(product?.allCombinations || item?.allCombinations)
  ?.filter((c) => c?.attributeId?.name_en === "Colour")
  ?.map((c) => (
    <div
      key={c._id}
      className="cb_cmn"
      title={c?.valueId?.name_en}
      style={{
        background: c?.valueId?.name_en?.toLowerCase() || "#ccc",
      }}
    />
  ))}

                  </div>

                  {/* 🔹 Product Name */}
                  <Link to={`/Product/${product?._id}`}>
                    <div className="productname">
                      {(product?.name_en || item?.name_en)
  ? ((product?.name_en || item?.name_en).length > 23
      ? (product?.name_en || item?.name_en).slice(0, 23) + "..."
      : (product?.name_en || item?.name_en))
  : ""}

                    </div>
                  </Link>

                  {/* 🔹 Price */}
                  <div className="productprice mb-2">
                   {(variant?.discountPrice || item?.discountPrice) ? (
  <>
    <span className="text-decoration-line-through me-2">
      ${Math.floor(variant?.price || item?.price)}
    </span>
    <span className="fw-bold text-danger">
      ${Math.floor(variant?.discountPrice || item?.discountPrice)}
    </span>
  </>
) : (
  <span>${Math.floor(variant?.price || item?.price)}</span>
)}

                  </div>

                  {/* 🔹 Add to Cart */}
              {
                location?.pathname.startsWith('/MyWishlists') ? (
    // <button
    //                 className="addtocart"
    //                 onClick={() => handleAddtoCart(product, variant)}
    //                 disabled={
    //                   !variant || !variant._id || variant?.isAddedInCart
    //                 }
    //               >
    //                 <img src="/assets/img/deletebtn.png" alt="bag" />{" "}
    //                Remove to Cart
    //               </button>
    null
                ):(
                      <button
                    className="addtocart"
                    onClick={() => handleAddtoCart(product, variant)}
                    disabled={
                      !variant || !variant._id || variant?.isAddedInCart
                    }
                  >
                    <img src="/assets/img/bag.png" alt="bag" />{" "}
                    {variant?.isAddedInCart ? "ADDED TO CART" : "ADD TO CART"}
                  </button>
                )
              }
                </div>
              </div>
            </div>
          );
        })
      )}
    </>
  );
};

export default Products;
