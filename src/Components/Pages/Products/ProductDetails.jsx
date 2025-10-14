import React, { useCallback, useEffect, useState } from "react";
import Header from "../../Common/HomeComponents/Header";
import Footer from "../../Common/HomeComponents/Footer";
import { Link, useNavigate, useParams } from "react-router-dom";
import { callMiddleWare } from "../../httpServices/webHttpServices";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { addCart, getCart, setScreenState, wishCart, wishListCart } from "../../app/serviceSlices/commonSlice";
import Products from "./Products";

const ProductDetails = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { id } = useParams();

  const [productData, setProductData] = useState([]);
    const [products, setNewProducts] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(0);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [wishlistStatus, setWishlistStatus] = useState({});
  const { isUserLoggedIn } = useSelector((state) => ({
    isUserLoggedIn: state?.commonSlice?.isUserLoggedIn,
  }));
  const COLOUR_MAP = {
    Red: '#FF0000',
    Green: '#008000',
    Blue: '#0000FF',
    Yellow: '#FFFF00',
    Orange: '#FFA500',
    Purple: '#800080',
    Pink: '#FFC0CB',
    Brown: '#A52A2A',
    Black: '#000000',
    White: '#FFFFFF',
    Gray: '#808080',
    Grey: '#808080',
    LightGray: '#D3D3D3',
    LightGrey: '#D3D3D3',
    DarkGray: '#A9A9A9',
    DarkGrey: '#A9A9A9',
    Cyan: '#00FFFF',
    Magenta: '#FF00FF',
    Maroon: '#800000',
    Navy: '#000080',
    Teal: '#008080',
    Lime: '#00FF00',
    Olive: '#808000',
    Beige: '#F5F5DC',
    Ivory: '#FFFFF0',
    Coral: '#FF7F50',
    Salmon: '#FA8072',
    Gold: '#FFD700',
    Silver: '#C0C0C0',
    Bronze: '#CD7F32',
    Mint: '#98FF98',
    Turquoise: '#40E0D0',
    Indigo: '#4B0082',
    Lavender: '#E6E6FA',
    Peach: '#FFE5B4',
    Khaki: '#F0E68C',
    Chocolate: '#D2691E',
    Crimson: '#DC143C',
    Plum: '#DDA0DD',
    'Sky Blue': '#87CEEB',
    Aquamarine: '#7FFFD4',
    Azure: '#F0FFFF',
    SlateGray: '#708090',
    'Light Blue': '#ADD8E6',
    'Dark Blue': '#00008B',
    'Light Green': '#90EE90',
    'Dark Green': '#006400',
    'Light Pink': '#FFB6C1',
    'Hot Pink': '#FF69B4',
    Copper: '#B87333',
    'Dark Beige': '#D8B89E',
    'Dark Fuchsia': '#8C006A',
    'Dark Olive': '#556B2F',
    Kiwi: '#8EE53F',
    Kurkumi: '#F4A300',
    Linen: '#FAF0E6',
    Melon: '#FDBCB4',
    'Of White': '#F8F8FF',
    Petroli: '#1D4459',
    'Rose Gold': '#B76E79',
    Simo: '#9E7B77',
    Tiffany: '#0ABAB5',
    Tutti: '#A2D5C6',
    Vinous: '#9E1B32',
  };

  const getProductDetails = async () => {
    try {
      setLoading(true);
      const response = await callMiddleWare({
        method: "GET",
        endpoint: "products/getProductDetails",
        id,
      });

      if (response.error) {
        throw new Error(response.message || "Failed to fetch product details");
      }

      setProductData(response.results);

      // Set initial selections
      if (response.results.variants && response.results.variants.length > 0) {
        setSelectedVariant(0);
        // Set initial color if available
        if (
          response.results.variants[0].combination &&
          response.results.variants[0].combination[0] &&
          response.results.variants[0].combination[0].valueId
        ) {
          setSelectedColor(
            response.results.variants[0].combination[0].valueId._id
          );
        }

        // Set initial size if available
        if (
          response.results.variants[0].combination &&
          response.results.variants[0].combination[1] &&
          response.results.variants[0].combination[1].valueId
        ) {
          setSelectedSize(
            response.results.variants[0].combination[1].valueId._id
          );
        }
      }
    } catch (error) {
      console.error(error?.message);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };
  const handleShare = async () => {
    const shareData = {
      title: "Check this out!",
      text: "I found something really interesting — take a look!",
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        console.log("Shared successfully!");
      } catch (error) {
        console.error("Error sharing:", error);
      }
    } else {
      // fallback for browsers that don't support navigator.share
      navigator.clipboard.writeText(shareData.url);
      alert("Sharing not supported — link copied to clipboard!");
    }
  };

  useEffect(() => {
    getProductDetails();
  }, [id]);

  // Handle color selection
  const handleColorSelect = (colorId) => {
    setSelectedColor(colorId);

    // Add null/undefined check for productData and its variants
    if (!productData || !productData.variants) return;

    // Find variant with this color and selected size (if any)
    let variantIndex = -1;

    if (selectedSize) {
      // Try to find variant with both selected color and size
      variantIndex = productData.variants.findIndex(
        (variant) =>
          variant.combination &&
          variant.combination.some(
            (comb) =>
              comb.valueId &&
              comb.valueId._id === colorId &&
              comb.attributeId.name_en === "Colour"
          ) &&
          variant.combination.some(
            (comb) =>
              comb.valueId &&
              comb.valueId._id === selectedSize &&
              comb.attributeId.name_en === "Size"
          )
      );
    }

    // If no variant found with both color and size, find one with just the color
    if (variantIndex === -1) {
      variantIndex = productData.variants.findIndex(
        (variant) =>
          variant.combination &&
          variant.combination.some(
            (comb) =>
              comb.valueId &&
              comb.valueId._id === colorId &&
              comb.attributeId.name_en === "Colour"
          )
      );
    }

    if (variantIndex !== -1) {
      setSelectedVariant(variantIndex);
    }
  };

  // Handle size selection
  const handleSizeSelect = (sizeId) => {
    setSelectedSize(sizeId);

    // Add null/undefined check for productData and its variants
    if (!productData || !productData.variants) return;

    // Find variant with this size and selected color (if any)
    let variantIndex = -1;

    if (selectedColor) {
      // Try to find variant with both selected size and color
      variantIndex = productData.variants.findIndex(
        (variant) =>
          variant.combination &&
          variant.combination.some(
            (comb) =>
              comb.valueId &&
              comb.valueId._id === sizeId &&
              comb.attributeId.name_en === "Size"
          ) &&
          variant.combination.some(
            (comb) =>
              comb.valueId &&
              comb.valueId._id === selectedColor &&
              comb.attributeId.name_en === "Colour"
          )
      );
    }

    // If no variant found with both size and color, find one with just the size
    if (variantIndex === -1) {
      variantIndex = productData.variants.findIndex(
        (variant) =>
          variant.combination &&
          variant.combination.some(
            (comb) =>
              comb.valueId &&
              comb.valueId._id === sizeId &&
              comb.attributeId.name_en === "Size"
          )
      );
    }

    if (variantIndex !== -1) {
      setSelectedVariant(variantIndex);
    }
  };


   const getRecommended = useCallback(async () => {
      const payload = { page: 1, pageSize: 5 };
      try {
        setLoading(true);
        setError(null);
        const response = await callMiddleWare({
          method: "PATCH",
          endpoint: "products/getRecomendedProducts",
          data: payload,
        });
        setNewProducts(response?.results?.products || []);
      } catch (error) {
        console.error("New arrivals fetch error:", error?.message);
        setError(error?.message);
      } finally {
        setLoading(false);
      }
    }, []);
     useEffect(() => {
      getRecommended();
    }, [getRecommended]);
  
  const addToWishlist = async (product, variant) => {
    if (!variant || !variant._id) {
      toast.error("Invalid variant");
      return;
    }

    try {
      if (isUserLoggedIn) {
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
        dispatch(wishListCart())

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
    }
  };

  const handleRemoveWishlist = async (product, variant) => {
    if (!product?._id || !variant?._id) {
      toast.error("Invalid product or variant");
      return;
    }

    try {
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
    }
  };
  // Format price with currency symbol
  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(price);
  };

  // Get available sizes from the product data
  const getAvailableSizes = () => {
    if (!productData) return [];

    // Try to get sizes from attributes
    if (productData.attributes && productData.attributes.length > 1) {
      const sizeAttribute = productData.attributes.find(
        attr => attr.name_en === "Size" || attr._id === "67f77f4d2089d1071ab81841"
      );
      if (sizeAttribute) return sizeAttribute.values;
    }

    // Fallback: extract sizes from variants
    const sizes = [];
    const seenSizes = new Set();

    if (productData.product?.variants) {
      productData.product.variants.forEach(variant => {
        if (variant.combination) {
          variant.combination.forEach(comb => {
            if (comb.attributeId?.name_en === "Size" && comb.valueId && !seenSizes.has(comb.valueId._id)) {
              sizes.push(comb.valueId);
              seenSizes.add(comb.valueId._id);
            }
          });
        }
      });
    }

    return sizes;
  };

  // Skeleton loading components
  const ImageSkeleton = () => (
    <div className="skeleton-box">
      <div className="skeleton-image"></div>
      <div className="skeleton-thumbnails">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="skeleton-thumbnail"></div>
        ))}
      </div>
    </div>
  );

  const InfoSkeleton = () => (
    <div className="skeleton-info">
      <div className="skeleton-line short"></div>
      <div className="skeleton-line medium"></div>
      <div className="skeleton-line long"></div>

      <div className="skeleton-options">
        <div className="skeleton-line short"></div>
        <div className="skeleton-color-options">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="skeleton-color"></div>
          ))}
        </div>
      </div>

      <div className="skeleton-options">
        <div className="skeleton-line short"></div>
        <div className="skeleton-size-options">
          {[1, 2, 3, 4, 5].map((item) => (
            <div key={item} className="skeleton-size"></div>
          ))}
        </div>
      </div>

      <div className="skeleton-buttons">
        <div className="skeleton-button"></div>
        <div className="skeleton-button"></div>
      </div>

      <div className="skeleton-accordions">
        {[1, 2, 3].map((item) => (
          <div key={item} className="skeleton-accordion"></div>
        ))}
      </div>
    </div>
  );

  const handleAddtoCart = async (product, variant) => {
    if (!variant || !variant._id) {
      toast.error("Please select a variant");
      return;
    }
    console.log(product);
    try {
      const cartItem = {
        productId: product?._id,
        variantId: variant._id,
        quantity: 1,
      };

      const getAuthentication = localStorage.getItem("bianca_web_token");

      await dispatch(addCart(cartItem));
      dispatch(getCart());
      // toast.success("Product added to cart successfully!");
    } catch (error) {
      console.error("Add to cart error:", error);
      toast.error(error?.message || "Something went wrong");
    }
  };

  const handleBuyNow = async (product, variant) => {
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

      await dispatch(addCart(cartItem));
      dispatch(getCart());
      dispatch(setScreenState('Cart'))
      // toast.success("Product added to cart!");
      navigate("/cart"); // Navigate to cart page
    } catch (error) {
      console.error("Buy now error:", error);
      toast.error(error?.message || "Something went wrong");
    }
  };
  if (error) {
    return (
      <>
        <Header />
        <div className="container py-5 text-center">
          <h3>Error Loading Product</h3>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={getProductDetails}>
            Try Again
          </button>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="py-3">
        <div className="container">
          <nav className="breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/Product">Product</Link>
            <span>/</span>
            <span className="active">
              {loading
                ? "Loading..."
                : productData?.product?.categoryId?.[0]?.name_en || "Product"}
            </span>
          </nav>
        </div>
      </div>

      <div className="productdetailspage pt-lg-4 pb-lg-5">
        <div className="container">
          <div className="row">
            {/* Left Column - Product Images */}
            <div className="col-md-6 colleft">
              {loading ? (
                <ImageSkeleton />
              ) : (
                <div className="productshow">
                  <div className="productmainimg">
                    {productData?.product?.variants?.[selectedVariant]?.images
                      ?.length > 0 ? (
                      <img
                        id="mainProductImage"
                        src={
                          productData.product.variants[selectedVariant]
                            .images[0].url
                        }
                        alt={productData.product.name_en}
                      />
                    ) : (
                      <img
                        id="mainProductImage"
                        src="/assets/img/placeholder-product.jpg"
                        alt="No image available"
                      />
                    )}
                    <a
                      className="favicon"
                      onClick={() =>
                        addToWishlist(
                          productData?.product?._id,
                          productData?.product?.variants?.[selectedVariant]
                        )
                      }
                    >
                      <img
                        src={
                          wishlistStatus[
                            productData?.product?.variants?.[selectedVariant]?._id
                          ]
                            ? "/assets/img/liked.png"
                            : "/assets/img/heart.png"
                        }
                        alt="wishlist"
                        style={{ cursor: "pointer" }}
                      />
                    </a>

 {productData?.product?.categoryId[0]?.name_en === 'Accessories' ? (
                                   null
                                        ) : (
                                                     <a
                      className="tryonbtn"
                      data-bs-toggle="modal"
                      data-bs-target="#warning"
                      href="javascript:void(0);"
                    >
                      <img src="/assets/img/tryon.png" alt="Try on" /> Try on
                    </a>
                                        )}

                  
                  </div>

                  {productData?.product?.variants?.[selectedVariant]?.images
                    ?.length > 1 && (
                      <div className="producthumbnail">
                        {productData.product.variants[selectedVariant].images.map(
                          (image, index) => (
                            <div key={index} className="thumbnailbox">
                              <img
                                src={image.url}
                                alt={`Thumbnail ${index + 1}`}
                                onClick={() =>
                                (document.getElementById(
                                  "mainProductImage"
                                ).src = image.url)
                                }
                              />
                            </div>
                          )
                        )}
                      </div>
                    )}
                </div>
              )}
            </div>

            {/* Right Column - Product Info */}
            <div className="col-md-6 colright">
              {loading ? (
                <InfoSkeleton />
              ) : (
                <div className="productright">
                  <div className="productdetilstop">
                    <div className="row align-items-center">
                      <div className="col">
                        <div className="sku mb-1">
                          SKU#: {productData?.product?.productId || "N/A"}
                        </div>
                        <div className="prdtnamee mb-1">
                          {productData?.product?.name_en || "Product Name"}
                        </div>
                        <div className="prdtpriceee">
                          {productData?.product?.variants?.[selectedVariant]
                            ?.discountPrice ? (
                            <>
                              <span className="original-price text-muted text-decoration-line-through me-2">
                                ${Math.round(
                                  productData.product.variants[selectedVariant]
                                    .price
                                )}
                              </span>
                              <span className="discounted-price">
                                ${Math.round(
                                  productData.product.variants[selectedVariant]
                                    .totalPrice
                                )}
                              </span>
                              <span className="discount-percentage text-success ms-2">
                                (
                                {Math.round(
                                  productData.product.variants[selectedVariant]
                                    .discountPercentage
                                )}
                                % OFF)
                              </span>
                            </>
                          ) : (
                            formatPrice(
                              productData?.product?.variants?.[selectedVariant]
                                ?.price || 0
                            )
                          )}
                        </div>
                      </div>
                      <div className="col-auto">
                        <a onClick={handleShare}>
                          <img src="/assets/img/upload.png" alt="Share" />
                        </a>
                      </div>
                    </div>
                  </div>

                  <div className="productdetilmid mb-4">
                    <div className="row mb-4">
                      <div className="col-md-12 mb-0">
                        <div className="row addtocartmodalmain">
                          {/* Color Selection */}
                          {productData?.attributes &&
                            productData.attributes.length > 0 && (
                              <div className="col-md-12 mb-3 border-bottom pb-3">
                                <div className="row">
                                  <div className="col-md-12 mb-2">
                                    <div className="cartoptionhead">
                                      Select Color
                                    </div>
                                  </div>
                                  <div className="col-md-12">
                                    <div
                                      className="row flex-nowrap px-2"
                                      style={{ overflowX: "inherit" }}
                                    >
                                      {productData.attributes[0].values.map(
                                        (color, index) => (
                                          <div
                                            key={color._id}
                                            className="col-auto px-1"
                                          >
                                            <button
                                              className={`cartcolor ${selectedColor === color._id
                                                ? "active"
                                                : ""
                                                }`}
                                              style={{
                                                backgroundColor: COLOUR_MAP[color.name_en] || '#CCCCCC', // fallback grey
                                                border:
                                                  selectedColor === color._id ? "1px solid #000" : "1px solid #ddd",
                                                width: '35px',
                                                height: '35px',
                                                borderRadius: '50%',
                                              }}

                                              onClick={() =>
                                                handleColorSelect(color._id)
                                              }
                                              title={color.name_en}
                                            />
                                          </div>
                                        )
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}

                          {/* Size Selection - Now using actual sizes from API */}
                          <div className="col-md-12 mb-3">
                            <div className="row">
                              <div className="col-md-12 mb-2 d-flex align-items-center justify-content-between">
                                <div className="cartoptionhead">
                                  Select Size
                                </div>
                                <a
                                  className="sizeguide"
                                  href="javascript:void(0);"
                                  data-bs-toggle="modal"
                                  data-bs-target="#sizeguide"
                                >
                                  Size Guide
                                </a>
                              </div>
                              <div className="col-md-12">
                                <div
                                  className="row flex-nowrap px-2"
                                  style={{ overflowX: "auto" }}
                                >
                                  {getAvailableSizes().map(
                                    (size, index) => (
                                      <div
                                        key={size._id}
                                        className="col-auto px-1"
                                      >
                                        <button
                                          className={`selectsizee ${selectedSize === size._id
                                            ? "active"
                                            : ""
                                            }`}
                                          onClick={() => handleSizeSelect(size._id)}
                                        >
                                          {size.name_en}
                                        </button>
                                      </div>
                                    )
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="row">
                      <div className="col-md-6 mb-md-0 mb-3">
                        <button
                          className="authbtns1 w-100"
                          onClick={() => handleBuyNow(
                            productData?.product,
                            productData?.product?.variants?.[selectedVariant]
                          )}
                        >
                          BUY NOW
                        </button>
                      </div>
                      <div className="col-md-6">
                        <button
                          className="authbtns2 w-100"
                          onClick={() => handleAddtoCart(
                            productData?.product,
                            productData?.product?.variants?.[selectedVariant]
                          )}
                        >
                          ADD TO CART
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="productdetbottom">
                    <div className="accordion" id="accordionExample">
                      {/* Product Details Accordion */}
                      <div className="accordion-item mb-3">
                        <h2 className="accordion-header" id="headingOne">
                          <button
                            className="accordion-button"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseOne"
                            aria-expanded="true"
                            aria-controls="collapseOne"
                          >
                            Product Details
                          </button>
                        </h2>
                        <div
                          id="collapseOne"
                          className="accordion-collapse collapse show"
                          aria-labelledby="headingOne"
                          data-bs-parent="#accordionExample"
                        >
                          <div className="accordion-body">
                            {productData?.product?.categoryId &&
                              productData.product.categoryId.length > 0 && (
                                <div className="d-flex justify-content-between pb-2">
                                  <span>Category</span>
                                  <span>
                                    {productData.product.categoryId[0].name_en}
                                  </span>
                                </div>
                              )}
                            {productData?.product?.brandId && (
                              <div className="d-flex justify-content-between pb-2">
                                <span>Brand</span>
                                <span>General</span>
                              </div>
                            )}
                            {productData?.product?.origin && (
                              <div className="d-flex justify-content-between pb-0">
                                <span>Origin</span>
                                <span>{productData.product.origin}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Description Accordion */}
                      <div className="accordion-item mb-3">
                        <h2 className="accordion-header" id="headingTwo">
                          <button
                            className="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#collapseTwo"
                            aria-expanded="false"
                            aria-controls="collapseTwo"
                          >
                            Description
                          </button>
                        </h2>
                        <div
                          id="collapseTwo"
                          className="accordion-collapse collapse"
                          aria-labelledby="headingTwo"
                          data-bs-parent="#accordionExample"
                        >
                          <div className="accordion-body">
                            <p>
                              {productData?.product?.description_en ||
                                "No description available."}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Specifications Accordion */}
                      {productData?.product?.specifications_en && (
                        <div className="accordion-item mb-3">
                          <h2 className="accordion-header" id="headingThree">
                            <button
                              className="accordion-button collapsed"
                              type="button"
                              data-bs-toggle="collapse"
                              data-bs-target="#collapseThree"
                              aria-expanded="false"
                              aria-controls="collapseThree"
                            >
                              Specifications
                            </button>
                          </h2>
                          <div
                            id="collapseThree"
                            className="accordion-collapse collapse"
                            aria-labelledby="headingThree"
                            data-bs-parent="#accordionExample"
                          >
                            <div className="accordion-body">
                              <p>{productData.product.specifications_en}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="similarproduct pt-5 pb-lg-4">
        <div className="container pb-4">
          <div className="row">
            <div className="col-md-12 mb-4">
              <div className="similarproducthead">Recommended Accessories</div>
            </div>
            <div className="col-md-12">
              <div className="row">
                <Products
                  products={products}
                  loading={loading}
                  classType={"col-small"}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="similarproduct py-5">
        <div className="container pb-4">
          <div className="row">
            <div className="col-md-12 mb-4">
              <div className="similarproducthead">You may also Like</div>
            </div>
            <div className="col-md-12">
              <div className="row">
                <Products
                  products={products}
                  loading={loading}
                  classType={"col-small"}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        className="modal fade sizeguidemodal addtocartmodal"
        id="sizeguide"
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
              />
              <div className="row pt-3">
                <div className="col-md-6">
                  <div className="tryontable">
                    <div className="table-responsive">
                      <table className="table">
                        <thead>
                          <tr>
                            <th>STANDARD</th>
                            <th>US SIZE</th>
                            <th>EU SIZE</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td>XXS</td>
                            <td>4</td>
                            <td>34</td>
                          </tr>
                          <tr>
                            <td>XS</td>
                            <td>6</td>
                            <td>36</td>
                          </tr>
                          <tr>
                            <td>S</td>
                            <td>8</td>
                            <td>38</td>
                          </tr>
                          <tr>
                            <td>M</td>
                            <td>10</td>
                            <td>40</td>
                          </tr>
                          <tr>
                            <td>L</td>
                            <td>12</td>
                            <td>42</td>
                          </tr>
                          <tr>
                            <td>XL</td>
                            <td>14</td>
                            <td>44</td>
                          </tr>
                          <tr>
                            <td>XXL</td>
                            <td>16</td>
                            <td>46</td>
                          </tr>
                          <tr>
                            <td>3XL</td>
                            <td>18</td>
                            <td>48</td>
                          </tr>
                          <tr>
                            <td>4XL</td>
                            <td>16</td>
                            <td>46</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="tryonimg">
                    <img src="/assets/img/tryonimg.png" alt />
                  </div>
                </div>
                <div className="col-md-12 mb-2 text-center">
                  <div className="noteee">
                    *Please note the measurements may vary according to
                    different brands and style.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div
        className="modal fade commanmodal"
        id="warning"
        tabIndex={-1}
        aria-labelledby="exampleModalLabel"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-body position-relative">
              <div className="row">
                <div className="col-md-12">
                  <div className="commanmodaltop">
                    <img src="/assets/img/warnning.png" alt />
                    <h2>Warning</h2>
                    <button type="button" class="close d-none" id="ccncl" data-dismiss="modal" aria-label="Close">
                      <span aria-hidden="true">&times;</span>
                    </button>
                    <p>
                      This feature lets you preview clothes on a virtual model
                      for a better shopping experience.
                    </p>
                  </div>
                </div>
                <div className="col-md-12 mt-4">
                  <div className="row">
                    <div className="col-md-12">

                      <a className="authbtns1" onClick={() => {
                        document
                          .querySelector(".modal")
                          .classList.remove("show");
                        document
                          .querySelector(
                            ".modal-backdrop"
                          )
                          .remove();
                        document.getElementById('ccncl').click()
                        navigate(`/Product/TryOn/${id}`)
                      }}
                        style={{
                          cursor: 'pointer'
                        }}
                      >
                        OKAY
                      </a>

                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
      {/* Modal code remains the same */}
      <div>{/* Modal content remains the same */}</div>

      {/* CSS styles remain the same */}
      <style>
        {`
                    .skeleton-box {
                        width: 100%;
                    }
                    
                    .skeleton-image {
                        width: 100%;
                        height: 400px;
                        background: #e0e0e0;
                        border-radius: 8px;
                        margin-bottom: 15px;
                        animation: pulse 1.5s infinite;
                    }
                    
                    .skeleton-thumbnails {
                        display: flex;
                        gap: 10px;
                    }
                    
                    .skeleton-thumbnail {
                        width: 80px;
                        height: 80px;
                        background: #e0e0e0;
                        border-radius: 4px;
                        animation: pulse 1.5s infinite;
                    }
                    
                    .skeleton-info {
                        width: 100%;
                    }
                    
                    .skeleton-line {
                        height: 16px;
                        background: #e0e0e0;
                        margin-bottom: 12px;
                        border-radius: 4px;
                        animation: pulse 1.5s infinite;
                    }
                    
                    .skeleton-line.short {
                        width: 30%;
                    }
                    
                    .skeleton-line.medium {
                        width: 60%;
                    }
                    
                    .skeleton-line.long {
                        width: 100%;
                    }
                    
                    .skeleton-options {
                        margin-bottom: 20px;
                    }
                    
                    .skeleton-color-options, .skeleton-size-options {
                        display: flex;
                        gap: 10px;
                        margin-top: 10px;
                    }
                    
                    .skeleton-color {
                        width: 40px;
                        height: 40px;
                        border-radius: 50%;
                        background: #e0e0e0;
                        animation: pulse 1.5s infinite;
                    }
                    
                    .skeleton-size {
                        width: 50px;
                        height: 40px;
                        border-radius: 4px;
                        background: #e0e0e0;
                        animation: pulse 1.5s infinite;
                    }
                    
                    .skeleton-buttons {
                        display: flex;
                        gap: 15px;
                        margin-bottom: 30px;
                    }
                    
                    .skeleton-button {
                        flex: 1;
                        height: 50px;
                        background: #e0e0e0;
                        border-radius: 4px;
                        animation: pulse 1.5s infinite;
                    }
                    
                    .skeleton-accordions {
                        display: flex;
                        flex-direction: column;
                        gap: 15px;
                    }
                    
                    .skeleton-accordion {
                        height: 50px;
                        background: #e0e0e0;
                        border-radius: 4px;
                        animation: pulse 1.5s infinite;
                    }
                    
                    @keyframes pulse {
                        0% {
                            opacity: 1;
                        }
                        50% {
                            opacity: 0.5;
                        }
                        100% {
                            opacity: 1;
                        }
                    }
                    
                    .cartcolor.active {
                        border: 2px solid #000 !important;
                        transform: scale(1.1);

                        
                    }
                    
                    .selectsizee.active {
                        background-color: #000;
                        color: #fff;
                    }
                `}
      </style>
    </>
  );
};

export default ProductDetails;