import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { addCart, getCart } from "../../app/serviceSlices/commonSlice";

const Products = ({ classType,products, loading }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleAddtoCart = async (product, variant) => {
    if (!variant) {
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
      } else {
        navigate("/Authentication");
      }
    } catch (error) {
      console.error("Add to cart error:", error);
      toast.error(error?.message || "Something went wrong");
    }
  };

  return (
    <>
      {loading ? (
        // 🔹 Skeleton Loader
        Array.from({ length: 4 }).map((_, i) => (
          <div className={classType =="col-medium" ? "col-auto" : classType == "col-large" ? "col-lg-4 col-md-4 mb-md-0 mb-4" : classType == "col-small" ? "col-lg-3 col-md-4 mb-4" : ""} key={i}>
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
        // 🔹 Render Products from API
        products?.map((product) => {
          const variant = product?.variant;
          const imageUrl =
            variant?.images?.[0]?.url || "/assets/img/product-placeholder.png";

          return (
            <div className={classType =="col-medium" ? "col-auto" : classType == "col-large" ? "col-lg-4 col-md-4 mb-md-0 mb-4" : classType == "col-small" ? "col-lg-3 col-md-4 mb-4" : ""} key={product._id}>
              <div className="productcomman" >
                <div className="productcommanimg mb-2">
                  <img src={imageUrl} alt={product.name_en} />
                  <button className="favicon">
                    <img src="/assets/img/heart.png" alt="wishlist" />
                  </button>
                </div>
                <div className="productcommandetails">
                  {/* 🔹 Colors */}
                  <div className="colorboxes d-flex align-items-center mb-2">
                    {product?.allCombinations
                      ?.filter((c) => c?.attributeId?.name_en === "Colour")
                      ?.map((c) => (
                        <div
                          key={c._id}
                          className="cb_cmn"
                          title={c?.valueId?.name_en}
                          style={{
                            background:
                              c?.valueId?.name_en?.toLowerCase() || "#ccc",
                          }}
                        />
                      ))}
                  </div>

                  {/* 🔹 Product Name (truncate to 46 chars) */}
                  <Link to={`/Product/${product?._id}`}>
                    <div className="productname">
                      {product?.name_en?.length > 46
                        ? product.name_en.slice(0, 46) + "..."
                        : product?.name_en}
                    </div>
                  </Link>

                  {/* 🔹 Price */}
                  <div className="productprice mb-2">
                    {variant?.discountPrice ? (
                      <>
                        <span className="text-decoration-line-through me-2">
                          ${Math.floor(variant?.price)}
                        </span>
                        <span className="fw-bold text-danger">
                          ${Math.floor(variant?.discountPrice)}
                        </span>
                      </>
                    ) : (
                      <span>${variant?.price}</span>
                    )}
                  </div>

                  {/* 🔹 Add to Cart */}
                  <button
                    className="addtocart"
                    onClick={() => handleAddtoCart(product, variant)}
                  >
                    <img src="/assets/img/bag.png" alt="bag" /> ADD TO CART
                  </button>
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
