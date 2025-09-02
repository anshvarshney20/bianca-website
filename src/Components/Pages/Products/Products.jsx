import React from "react";
import { Link } from "react-router-dom";

const Products = ({ products, loading }) => {
  return (
    <>
      {loading ? (
        // 🔹 Skeleton Loader (repeat 4 placeholders)
        Array.from({ length: 4 }).map((_, i) => (
          <div className="col-auto" key={i}>
            <div className="productcomman animate-pulse">
              <div className="productcommanimg mb-2 bg-light" style={{ height: 200 }} />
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
            <div className="col-auto" key={product._id}>
              <div className="productcomman">
                <div className="productcommanimg mb-2">
                  <img src={imageUrl} alt={product.name_en} />
                  <a className="favicon" href="javascript:;">
                    <img src="/assets/img/heart.png" alt="wishlist" />
                  </a>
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

                  {/* 🔹 Product Name */}
                  {/* 🔹 Product Name (truncate to 30 chars) */}
                  <Link to={`/Product/${product?._id}`}>                
                    <div className="productname">
                    {product?.name_en?.length > 40
                      ? product.name_en.slice(0, 40) + "..."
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
                  <a
                    className="addtocart"
                    href="javascript:;"
                    data-bs-toggle="modal"
                    data-bs-target="#addtocard"
                  >
                    <img src="/assets/img/bag.png" alt="bag" /> ADD TO CART
                  </a>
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
