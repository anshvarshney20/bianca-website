import React, { useEffect, useState } from 'react'
import { callMiddleWare } from '../../httpServices/webHttpServices';
import { addCart, getCart, wishCart, wishListCart } from '../../app/serviceSlices/commonSlice';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import i18next, { t } from "i18next";

const ProductDetail = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [productDetails, setProductDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [selectedColor, setSelectedColor] = useState(null);
    const [selectedSize, setSelectedSize] = useState(null);
    const [availableColors, setAvailableColors] = useState([]);
    const [availableSizes, setAvailableSizes] = useState([]);
    const [wishlistStatus, setWishlistStatus] = useState({});
    const [selectedVariant, setSelectedVariant] = useState(null);

    // modal states
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [showWarningModal, setShowWarningModal] = useState(false);

    const { isUserLoggedIn, currency } = useSelector((state) => ({
        isUserLoggedIn: state?.commonSlice?.isUserLoggedIn,
        currency: state?.commonSlice?.currency,
    }));
    const [isMobile, setIsMobile] = useState(false);
    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth <= 768); // You can adjust the breakpoint
        };
        handleResize();
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);
    const getProductDetails = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await callMiddleWare({
                method: "PATCH",
                endpoint: "products/getHomeProductList",
                data: { page: 1, pageSize: 10 },
            });

            const firstProduct = response?.results?.homeProducts?.[0];
            if (firstProduct) {
                setProductDetails(firstProduct);
                extractColorAndSizeOptions(firstProduct);
            } else {
                setError("No product details found");
            }
        } catch (error) {
            console.log(error?.message);
            setError("Failed to load product details");
        } finally {
            setLoading(false);
        }
    }

    // Extract unique colors and sizes from variants and find matching variant
    const extractColorAndSizeOptions = (product) => {
        if (!product?.productId?.variants) return;

        const colors = new Set();
        const sizes = new Set();

        product.productId.variants.forEach(variant => {
            variant.combination.forEach(comb => {
                if (comb.attributeId.name_en === 'Colour') {
                    colors.add({
                        id: comb.valueId._id,
                        name: comb.valueId.name_en,
                        value: comb.valueId.name_en.toLowerCase()
                    });
                }
                if (comb.attributeId.name_en === 'Size') {
                    sizes.add({
                        id: comb.valueId._id,
                        name: comb.valueId.name_en,
                        value: comb.valueId.name_en
                    });
                }
            });
        });

        const colorsArray = Array.from(colors);
        const sizesArray = Array.from(sizes);

        setAvailableColors(colorsArray);
        setAvailableSizes(sizesArray);

        // Set initial selections
        if (colorsArray.length > 0) setSelectedColor(colorsArray[0]);
        if (sizesArray.length > 0) setSelectedSize(sizesArray[0]);

        // Find initial variant based on selections
        findMatchingVariant(product.productId, colorsArray[0], sizesArray[0]);
    }

    // Find variant that matches selected color and size
    const findMatchingVariant = (product, color, size) => {
        if (!product?.variants || !color || !size) return;

        const matchingVariant = product.variants.find(variant => {
            const hasColor = variant.combination.some(comb =>
                comb.attributeId.name_en === 'Colour' &&
                comb.valueId._id === color.id
            );
            const hasSize = variant.combination.some(comb =>
                comb.attributeId.name_en === 'Size' &&
                comb.valueId._id === size.id
            );
            return hasColor && hasSize;
        });

        setSelectedVariant(matchingVariant || product.variants[0]);
    }

    useEffect(() => {
        getProductDetails();
    }, []);

    // Update variant when color or size changes
    useEffect(() => {
        if (productDetails && selectedColor && selectedSize) {
            findMatchingVariant(productDetails.productId, selectedColor, selectedSize);
        }
    }, [selectedColor, selectedSize, productDetails]);

    const changeImage = (index) => {
        setSelectedImageIndex(index);
    }

    const handleAddtoCart = async () => {
        if (!selectedVariant || !selectedVariant._id) {
            toast.error("Please select a variant");
            return;
        }

        try {
            const cartItem = {
                productId: productDetails?.productId?._id,
                variantId: selectedVariant._id,
                quantity: 1,
            };

            await dispatch(addCart(cartItem));
            dispatch(getCart());
            // toast.success("Product added to cart successfully!");
        } catch (error) {
            console.error("Add to cart error:", error);
            toast.error(error?.message || "Something went wrong");
        }
    };

    const handleBuyNow = async () => {
        if (!selectedVariant || !selectedVariant._id) {
            toast.error("Please select a variant");
            return;
        }

        try {
            const cartItem = {
                productId: productDetails?.productId?._id,
                variantId: selectedVariant._id,
                quantity: 1,
            };

            await dispatch(addCart(cartItem));
            dispatch(getCart());
            navigate("/cart");
        } catch (error) {
            console.error("Buy now error:", error);
            toast.error(error?.message || "Something went wrong");
        }
    };

    // Handler for Try On button
    const handleTryOnClick = () => {
        if (!isUserLoggedIn) {
            setShowLoginModal(true);
        } else {
            setShowWarningModal(true);
        }
    };

    const addToWishlist = async () => {
        if (!selectedVariant || !selectedVariant._id) {
            toast.error("Invalid variant");
            return;
        }

        try {
            if (isUserLoggedIn) {
                // 🔹 Optimistic UI update
                setWishlistStatus((prev) => ({
                    ...prev,
                    [selectedVariant._id]: !prev[selectedVariant._id],
                }));

                const result = await dispatch(
                    wishCart({
                        productId: productDetails?.productId?._id,
                        variantId: selectedVariant._id,
                    })
                );
                dispatch(wishListCart())

                if (result?.error) {
                    // rollback if API fails
                    setWishlistStatus((prev) => ({
                        ...prev,
                        [selectedVariant._id]: !prev[selectedVariant._id],
                    }));
                    toast.error(result?.message || "Failed to update wishlist");
                } else {
                    toast.success(
                        wishlistStatus[selectedVariant._id]
                            ? "Removed from Wishlist"
                            : "Added to Wishlist"
                    );
                }
            } else {
                navigate("/login");
            }
        } catch (error) {
            console.error(error?.message);
            toast.error("Failed to update wishlist");
        }
    };

    const handleColorSelect = (color) => {
        setSelectedColor(color);
    }

    const handleSizeSelect = (size) => {
        setSelectedSize(size);
    }

    // Generate color classes dynamically
    const getColorClass = (colorName, index) => {
        const colorMap = {
            'lavender': 'c_color1',
            'red': 'c_color2',
            'blue': 'c_color3',
            'green': 'c_color4',
            'black': 'c_color5',
            'white': 'c_color6',
            'yellow': 'c_color7'
        };

        return colorMap[colorName] || `c_color${(index % 7) + 1}`;
    }

    // Skeleton Loading Component
    const SkeletonLoader = () => (
        <div className="productdetailspage pt-lg-4 pb-lg-5">
            <div className="container">
                <div className="row">
                    {/* Image Gallery Skeleton */}
                    <div className="col-md-6 colleft">
                        <div className="productshow">
                            <div className="productmainimg skeleton" style={{ height: '780px' }}></div>
                            <div className="producthumbnail d-flex mt-3">
                                {[1, 2, 3, 4].map((item) => (
                                    <div key={item} className="thumbnailbox me-2">
                                        <div className="skeleton" style={{ width: '80px', height: '80px' }}></div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Product Info Skeleton */}
                    <div className="col-md-6 colright">
                        <div className="productright">
                            <div className="productdetilstop mb-4">
                                <div className="skeleton mb-2" style={{ height: '20px', width: '120px' }}></div>
                                <div className="skeleton mb-2" style={{ height: '28px', width: '200px' }}></div>
                                <div className="skeleton mb-3" style={{ height: '24px', width: '100px' }}></div>
                            </div>

                            <div className="productdetilmid mb-4">
                                {/* Color Selection Skeleton */}
                                <div className="row mb-4">
                                    <div className="col-md-12 mb-3 border-bottom pb-3">
                                        <div className="skeleton mb-2" style={{ height: '20px', width: '120px' }}></div>
                                        <div className="d-flex">
                                            {[1, 2, 3, 4, 5].map((item) => (
                                                <div key={item} className="skeleton me-2" style={{ width: '30px', height: '30px', borderRadius: '50%' }}></div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Size Selection Skeleton */}
                                <div className="row mb-4">
                                    <div className="col-md-12 mb-3">
                                        <div className="d-flex justify-content-between mb-2">
                                            <div className="skeleton" style={{ height: '20px', width: '100px' }}></div>
                                            <div className="skeleton" style={{ height: '20px', width: '80px' }}></div>
                                        </div>
                                        <div className="d-flex">
                                            {[1, 2, 3, 4, 5].map((item) => (
                                                <div key={item} className="skeleton me-2" style={{ width: '40px', height: '40px' }}></div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Button Skeleton */}
                                <div className="row">
                                    <div className="col-md-12 mb-md-0 mb-3 py-2">
                                        <div className="skeleton" style={{ height: '50px' }}></div>
                                    </div>
                                    <div className="col-md-6 mb-md-0 mb-3">
                                        <div className="skeleton" style={{ height: '50px' }}></div>
                                    </div>
                                    <div className="col-md-6">
                                        <div className="skeleton" style={{ height: '50px' }}></div>
                                    </div>
                                </div>
                            </div>

                            {/* Accordion Skeleton */}
                            <div className="productdetbottom">
                                {[1, 2, 3].map((item) => (
                                    <div key={item} className="accordion-item mb-3">
                                        <div className="accordion-header">
                                            <div className="skeleton" style={{ height: '50px' }}></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    if (loading) {
        return <SkeletonLoader />;
    }

    if (error) {
        return (
            <div className="productdetailspage pt-lg-4 pb-lg-5">
                <div className="container">
                    <div className="alert alert-danger text-center">
                        {error}
                        <button
                            className="btn btn-primary ms-3"
                            onClick={getProductDetails}
                        >
                            {t('Try Again')}
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (!productDetails) {
        return (
            <div className="productdetailspage pt-lg-4 pb-lg-5">
                <div className="container">
                    <div className="alert alert-warning text-center">
                        {t('No product details available')}
                    </div>
                </div>
            </div>
        );
    }

    const product = productDetails.productId;
    const images = product?.images || [];
    console.log(productDetails?.variants?.[0]?.images?.[0]?.url)
    const mainImage = productDetails?.productId?.variants?.[0]?.images?.[0]?.url;
    console.log()
    return (
        mainImage && (
            <>
            
         
            <div className="productdetailspage pt-lg-4 pb-lg-5">
                <div className="container">
                    <div className="row">
                        <div className="col-md-6 colleft">
                            <div className="productshow">
                                <div className={isMobile ? "productmaindetailimgmobile" : "productmaindetailimg"}>
                                    <img
                                        id="mainProductImage"
                                        src={mainImage}
                                        alt={product?.name_en || "Product Image"}
                                        style={{ width: '100%', height: isMobile ? '550px' : '750px', objectFit: 'cover !important' }}
                                    />
                                    <button
                                        className="favicon"
                                        onClick={addToWishlist}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            cursor: 'pointer',
                                            position: 'absolute',
                                            top: '10px',
                                            right: '10px'
                                        }}
                                    >
                                        <img
                                            src={
                                                wishlistStatus[selectedVariant?._id]
                                                    ? "/assets/img/liked.png"
                                                    : "/assets/img/heart.png"
                                            }
                                            alt="Add to favorites"
                                        />
                                    </button>
                                </div>
                                {images.length > 0 && (
                                    <div className="producthumbnail">
                                        {images.map((image, index) => (
                                            <div key={index} className="thumbnailbox">
                                                <img
                                                    src={image.url}
                                                    alt={`Thumbnail ${index + 1}`}
                                                    onClick={() => changeImage(index)}
                                                    style={{
                                                        // width: '80px',
                                                        // height: '80px',
                                                        objectFit: 'cover',
                                                        cursor: 'pointer',
                                                        border: selectedImageIndex === index ? '2px solid #007bff' : '1px solid #ddd'
                                                    }}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="col-md-6 colright">
                            <div className="productright">
                                <div className="productdetilstop">
                                    <div className="row align-items-center">
                                        <div className="col">
                                            <div className="sku mb-1">
                                                SKU#: {product?.productId || "N/A"}
                                            </div>
                                            <div className="prdtnamee mb-1">
                                                {i18next.language === "ar" ? product?.name_ar : product?.name_en || "Product Name"}
                                            </div>
                                            <div className="prdtpriceee">
                                                {currency === 'Saudi Arabia'
                                                    ? 'SAR'
                                                    : currency === 'Qatar'
                                                        ? 'QAR'
                                                        : currency === 'United Arab Emirates'
                                                            ? 'AED'
                                                            : currency === 'United States'
                                                                ? '$'
                                                                : '$'}{selectedVariant?.price || product?.price || "0.00"}
                                            </div>
                                        </div>
                                        <div className="col-auto">
                                            <button
                                                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                                                onClick={async () => {
                                                    try {
                                                        // Build product-specific URL safely
                                                        const productUrl = `${window.location.origin}`;
                                                        console.log(productUrl)
                                                        if (navigator.share) {
                                                            await navigator.share({
                                                                title: product?.name_en || 'Product',
                                                                text: product?.description_en || '',
                                                                url: productUrl,
                                                            });
                                                        } else if (navigator.clipboard) {
                                                            await navigator.clipboard.writeText(productUrl);
                                                            toast.success('Link copied to clipboard!');
                                                        } else {
                                                            // Fallback method for older browsers
                                                            const textArea = document.createElement('textarea');
                                                            textArea.value = productUrl;
                                                            document.body.appendChild(textArea);
                                                            textArea.select();
                                                            document.execCommand('copy');
                                                            document.body.removeChild(textArea);
                                                            toast.success('Link copied to clipboard!');
                                                        }
                                                    } catch (err) {
                                                        console.error('Share error:', err);
                                                        toast.error('Unable to share link. Please copy manually.');
                                                    }
                                                }}
                                            >
                                                <img src="/assets/img/upload.png" alt="Share" />
                                            </button>

                                        </div>
                                    </div>
                                </div>
                                <div className="productdetilmid mb-4">
                                    <div className="row mb-4">
                                        <div className="col-md-12 mb-0">
                                            <div className="row addtocartmodalmain">
                                                {/* Color Selection */}
                                                {availableColors.length > 0 && (
                                                    <div className="col-md-12 mb-3 border-bottom pb-3">
                                                        <div className="row">
                                                            <div className="col-md-12 mb-2">
                                                                <div className="cartoptionhead">
                                                                    {t('Select Color')}
                                                                </div>
                                                            </div>
                                                            <div className="col-md-12">
                                                                <div className="row flex-nowrap px-2">
                                                                    {availableColors.map((color, index) => (
                                                                        <div key={color.id} className="col-auto px-1">
                                                                            <button
                                                                                className={`cartcolor ${getColorClass(color.value, index)} ${selectedColor?.id === color.id ? 'active' : ''}`}
                                                                                onClick={() => handleColorSelect(color)}
                                                                                title={color.name}

                                                                                style={{
                                                                                    border: 'none', cursor: 'pointer',
                                                                                    width: '35px',
                                                                                    height: '35px',
                                                                                    borderRadius: '50%',
                                                                                }}
                                                                            />
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Size Selection */}
                                                {availableSizes.length > 0 && (
                                                    <div className="col-md-12 mb-3">
                                                        <div className="row">
                                                            <div className="col-md-12 mb-2 d-flex align-items-center justify-content-between">
                                                                <div className="cartoptionhead">
                                                                    {t('Select Size')}
                                                                </div>
                                                                <button
                                                                    className="sizeguide"
                                                                    href="javascript:void(0);"
                                                                    data-bs-toggle="modal"
                                                                    data-bs-target="#sizeguide"
                                                                    style={{ background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer' }}
                                                                >
                                                                    {t('Size Guide')}
                                                                </button>
                                                            </div>
                                                            <div className="col-md-12">
                                                                <div className="row flex-nowrap px-2">
                                                                    {availableSizes.map((size) => (
                                                                        <div key={size.id} className="col-auto px-1">
                                                                            <button
                                                                                className={`selectsizee ${selectedSize?.id === size.id ? 'active' : ''}`}
                                                                                onClick={() => handleSizeSelect(size)}
                                                                                style={{ background: selectedSize?.id === size.id ? '' : 'white', border: '1px solid #ddd', cursor: 'pointer' }}
                                                                            >
                                                                                {size.name}
                                                                            </button>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="row">
                                        <div className="col-md-12 mb-md-0 mb-3 py-2">
                                            {product?.categoryId?.[0]?.name_en === 'Accessories' ? (
                                                null
                                            ) : (
                                                <button className="authbtns1" style={{ width: '100%' }} onClick={handleTryOnClick}>
                                                    <img src="/assets/img/tryon.png" alt="Try on" /> {t('Try On')}
                                                </button>
                                            )}

                                        </div>
                                        <div className="col-md-6 mb-md-0 mb-3">
                                            <button
                                                className="authbtns1"
                                                style={{ width: '100%' }}
                                                onClick={handleBuyNow}
                                            >
                                                {t('BUY NOW')}
                                            </button>
                                        </div>
                                        <div className="col-md-6">
                                            <button
                                                className="authbtns2"
                                                style={{ width: '100%' }}
                                                onClick={handleAddtoCart}
                                            >
                                                {t('ADD TO CART')}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                {/* <hr /> */}
                                <div className="productdetbottom">

                                    {/* <div className="row justify-content-center text-center mt-3">
                                  {
                                    isMobile ? (
                                         <img src="/assets/img/Frame.png" alt="" />
                                    ):(
                                        <>
  <div className="col-auto d-flex align-items-center mx-3">
    <img src="/assets/img/delivery.png" alt="Delivery" className="me-2" />
    <span><>Delivery in 2-5 Days</></span>
  </div>
  <div className="col-auto d-flex align-items-center mx-3">
    <img src="/assets/img/lockk.png" alt="Safe Payments" className="me-2" />
    <span><>Safe Payments</></span>
  </div>
  <div className="col-auto d-flex align-items-center mx-3">
    <img src="/assets/img/box.png" alt="Free Shipping" className="me-2" />
    <span><>Free Shipping</></span>
  </div>
  </>
                                    )
                                  }

</div> */}

                                    <div className="accordion my-3" id="accordionExample">
                                        <div className="accordion-item mb-3">
                                            <h2 className="accordion-header" id="headingOne">
                                                <button className="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#collapseOne" aria-expanded="false" aria-controls="collapseOne">
                                                    {t('Product Details')}
                                                </button>
                                            </h2>
                                            <div id="collapseOne" className="accordion-collapse collapse" aria-labelledby="headingOne" data-bs-parent="#accordionExample">
                                                <div className="accordion-body">
                                                    <div className="d-flex justify-content-between pb-2">
                                                        <span>{t('Category')}</span>
                                                        <span>{product?.categoryId?.[0]?.name_en || "Dress"}</span>
                                                    </div>
                                                    <div className="d-flex justify-content-between pb-2">
                                                        <span>{t('Brand')}</span>
                                                        <span>{product?.brandId?.name_en || "General"}</span>
                                                    </div>
                                                    <div className="d-flex justify-content-between pb-0">
                                                        <span>{t('Designer')}</span>
                                                        <span>{product?.brandId?.name_en || "bn_collection"}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="accordion-item mb-3">
                                            <h2 className="accordion-header" id="headingTwo">
                                                <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseTwo" aria-expanded="false" aria-controls="collapseTwo">
                                                    {t('Description')}
                                                </button>
                                            </h2>
                                            <div id="collapseTwo" className="accordion-collapse collapse" aria-labelledby="headingTwo" data-bs-parent="#accordionExample">
                                                <div className="accordion-body">
                                                    <p>{product?.description_en || "No description available."}</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="accordion-item mb-3">
                                            <h2 className="accordion-header" id="headingThree">
                                                <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseThree" aria-expanded="false" aria-controls="collapseThree">
                                                    {t('Delivery & Return Timeline')}
                                                </button>
                                            </h2>
                                            <div id="collapseThree" className="accordion-collapse collapse" aria-labelledby="headingThree" data-bs-parent="#accordionExample">
                                                <div className="accordion-body">
                                                    <div className="d-flex justify-content-between pb-2">
                                                        <span>{t('Delivery Time')}</span>
                                                        <span>{t('5-10 business days')}</span>
                                                    </div>
                                                    <div className="d-flex justify-content-between pb-0">
                                                        <span>{t('Return Policy')}</span>
                                                        <span>{t('Returnable within 7 days')}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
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
                                                            <th>{t('STANDARD')}</th>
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
                                            {t('*Please note the measurements may vary according to different brands and style.')}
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
                                            <h2>{t('Warning')}</h2>
                                            <button type="button" class="close d-none" id="ccncl" data-dismiss="modal" aria-label="Close">
                                                <span aria-hidden="true">&times;</span>
                                            </button>
                                            <p>
                                                {t('This feature lets you preview clothes on a virtual model for a better shopping experience.')}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="col-md-12 mt-4">
                                        <div className="row">
                                            <div className="col-md-12">

                                                <a className="authbtns1"
                                                    style={{
                                                        cursor: 'pointer'
                                                    }}
                                                    onClick={() => {
                                                        document.getElementById('ccncl').click()
                                                        document
                                                            .querySelector(".modal")
                                                            .classList.remove("show");
                                                        document
                                                            .querySelector(
                                                                ".modal-backdrop"
                                                            )
                                                            .remove();
                                                        navigate(`/Product/TryOn/${productDetails?.productId?._id}`)
                                                    }}>
                                                    {t('OKAY')}
                                                </a>

                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <style jsx>  {`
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

                        width: 50px;
                        height: 50px;
                        border-radius: 50%;
                    }
                    
                    .selectsizee.active {
                        background-color: #000;
                        color: #fff;
                    }
                `}</style>
            </div>
  {showLoginModal && (
                <>
                    <div className="modal-backdrop fade show" onClick={() => setShowLoginModal(false)}></div>
                    <div className="modal fade commanmodal show" style={{ display: 'block' }} tabIndex={-1} aria-labelledby="loginModalLabel" aria-hidden="false">
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content">
                                <div className="modal-body position-relative">
                                    <button type="button" className="btn-close" onClick={() => setShowLoginModal(false)} aria-label={t("Close")} />
                                    <div className="row">
                                        <div className="col-md-12">
                                            <div className="commanmodaltop">
                                                <img src="/assets/img/login-icon.png" alt="" />
                                                <h2>{t("Login Required")}</h2>
                                                <p>{t("You need to log in to use the Try On feature.")}</p>
                                            </div>
                                        </div>
                                        <div className="col-md-12 mt-4 text-center">
                                            <a className="authbtns1" onClick={() => {
                                                setShowLoginModal(false);
                                                navigate("*");
                                            }} style={{ cursor: "pointer" }}>
                                                {t("LOGIN")}
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
            {showWarningModal && (
                <>
                    <div className="modal-backdrop fade show" onClick={() => setShowWarningModal(false)}></div>
                    <div className="modal fade commanmodal show" style={{ display: 'block' }} tabIndex={-1} aria-labelledby="exampleModalLabel" aria-hidden="false">
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content">
                                <div className="modal-body position-relative">
                                    <button type="button" className="btn-close" onClick={() => setShowWarningModal(false)} aria-label={t("Close")} />
                                    <div className="row">
                                        <div className="col-md-12">
                                            <div className="commanmodaltop">
                                                <img src="/assets/img/warnning.png" alt="" />
                                                <h2>{t("Warning")}</h2>
                                                <p>{t("This feature lets you preview clothes on a virtual model for a better shopping experience.")}</p>
                                            </div>
                                        </div>
                                        <div className="col-md-12 mt-4 text-center">
                                            <a className="authbtns1" onClick={() => {
                                                setShowWarningModal(false);
                                                navigate(`/Product/TryOn/${productDetails?.productId?._id}`);
                                            }} style={{ cursor: "pointer" }}>
                                                {t("OKAY")}
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
            
             </>
        )
    )
}

export default ProductDetail;