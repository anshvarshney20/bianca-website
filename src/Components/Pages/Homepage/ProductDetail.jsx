import React, { useEffect, useState } from 'react'
import { callMiddleWare } from '../../httpServices/webHttpServices';

const ProductDetail = () => {
    const [productDetails, setProductDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);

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

    useEffect(() => {
        getProductDetails();
    }, []);

    const changeImage = (index) => {
        setSelectedImageIndex(index);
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
                                    <div className="col-md-12 mb-3 py-2">
                                        <div className="skeleton" style={{ height: '50px' }}></div>
                                    </div>
                                    <div className="col-md-6 mb-3">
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
                            Retry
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
                        No product details available
                    </div>
                </div>
            </div>
        );
    }

    const product = productDetails.productId;
    const images = product?.images || [];
    const mainImage = images[selectedImageIndex] || { url: "/assets/img/productmainimg.jpg" };

    return (
        <div className="productdetailspage pt-lg-4 pb-lg-5">
            <div className="container">
                <div className="row">
                    <div className="col-md-6 colleft">
                        <div className="productshow">
                            <div className="productmainimg">
                                <img 
                                    id="mainProductImage" 
                                    src={mainImage.url} 
                                    alt={product?.name_en || "Product Image"}
                                    style={{ width: '100%', height: '780px', objectFit: 'cover' }}
                                />
                                <a className="favicon" href="javascript:void(0);">
                                    <img src="/assets/img/heart.png" alt="Add to favorites" />
                                </a>
                            </div>
                            {images.length > 0 && (
                                <div className="producthumbnail mt-3">
                                    {images.map((image, index) => (
                                        <div key={index} className="thumbnailbox">
                                            <img 
                                                src={image.url} 
                                                alt={`Thumbnail ${index + 1}`}
                                                onClick={() => changeImage(index)}
                                                style={{ 
                                                    width: '80px', 
                                                    height: '80px', 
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
                                            {product?.name_en || "Product Name"}
                                        </div>
                                        <div className="prdtpriceee">
                                            ${product?.price || "0.00"}
                                        </div>
                                    </div>
                                    <div className="col-auto">
                                        <a href="javascript:void(0);">
                                            <img src="/assets/img/upload.png" alt="Share" />
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <div className="productdetilmid mb-4">
                                <div className="row mb-4">
                                    <div className="col-md-12 mb-0">
                                        <div className="row addtocartmodalmain">
                                            <div className="col-md-12 mb-3 border-bottom pb-3">
                                                <div className="row">
                                                    <div className="col-md-12 mb-2">
                                                        <div className="cartoptionhead">
                                                            Select Color
                                                        </div>
                                                    </div>
                                                    <div className="col-md-12">
                                                        <div className="row flex-nowrap px-2">
                                                            {[1, 2, 3, 4, 5, 6, 7].map((item) => (
                                                                <div key={item} className="col-auto px-1">
                                                                    <a 
                                                                        className={`cartcolor c_color${item}`} 
                                                                        href="javascript:void(0);"
                                                                    />
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="col-md-12 mb-3">
                                                <div className="row">
                                                    <div className="col-md-12 mb-2 d-flex align-items-center justify-content-between">
                                                        <div className="cartoptionhead">
                                                            Select Size
                                                        </div>
                                                        <a className="sizeguide" href="javascript:void(0);" data-bs-toggle="modal" data-bs-target="#sizeguide">
                                                            Size Guide
                                                        </a>
                                                    </div>
                                                    <div className="col-md-12">
                                                        <div className="row flex-nowrap px-2">
                                                            {['40', '42', '44', '46', '48', '50', '52'].map((size) => (
                                                                <div key={size} className="col-auto px-1">
                                                                    <a 
                                                                        className="selectsizee" 
                                                                        href="javascript:void(0);"
                                                                    >
                                                                        {size}
                                                                    </a>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="row">
                                    <div className="col-md-12 mb-md-0 mb-3 py-2">
                                        <a className="authbtns1" href="add-to-cart.html">
                                            Try On
                                        </a>
                                    </div>
                                    <div className="col-md-6 mb-md-0 mb-3">
                                        <a className="authbtns1" href="add-to-cart.html">
                                            BUY NOW
                                        </a>
                                    </div>
                                    <div className="col-md-6">
                                        <a className="authbtns2" href="add-to-cart.html">
                                            ADD TO CART
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <div className="productdetbottom">
                                <div className="accordion" id="accordionExample">
                                    <div className="accordion-item mb-3">
                                        <h2 className="accordion-header" id="headingOne">
                                            <button className="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#collapseOne" aria-expanded="false" aria-controls="collapseOne">
                                                Product Details
                                            </button>
                                        </h2>
                                        <div id="collapseOne" className="accordion-collapse collapse" aria-labelledby="headingOne" data-bs-parent="#accordionExample">
                                            <div className="accordion-body">
                                                <div className="d-flex justify-content-between pb-2">
                                                    <span>Category</span>
                                                    <span>{product?.categoryId?.[0] || "Dress"}</span>
                                                </div>
                                                <div className="d-flex justify-content-between pb-2">
                                                    <span>Brand</span>
                                                    <span>{product?.brandId?.name_en || "General"}</span>
                                                </div>
                                                <div className="d-flex justify-content-between pb-0">
                                                    <span>Designer</span>
                                                    <span>{product?.brandId?.name_en || "bn_collection"}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="accordion-item mb-3">
                                        <h2 className="accordion-header" id="headingTwo">
                                            <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapseTwo" aria-expanded="false" aria-controls="collapseTwo">
                                                Description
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
                                                Delivery & Return Timeline
                                            </button>
                                        </h2>
                                        <div id="collapseThree" className="accordion-collapse collapse" aria-labelledby="headingThree" data-bs-parent="#accordionExample">
                                            <div className="accordion-body">
                                                <div className="d-flex justify-content-between pb-2">
                                                    <span>Delivery Time</span>
                                                    <span>5-10 business days</span>
                                                </div>
                                                <div className="d-flex justify-content-between pb-0">
                                                    <span>Return Policy</span>
                                                    <span>Returnable within 7 days</span>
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

            <style jsx>{`
                .skeleton {
                    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
                    background-size: 200% 100%;
                    animation: loading 1.5s infinite;
                    border-radius: 4px;
                }
                
                @keyframes loading {
                    0% {
                        background-position: 200% 0;
                    }
                    100% {
                        background-position: -200% 0;
                    }
                }
                
                .producthumbnail {
                    display: flex;
                    gap: 10px;
                    overflow-x: auto;
                }
                
                .thumbnailbox {
                    flex-shrink: 0;
                }
                
                .cartcolor {
                    display: block;
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    border: 2px solid transparent;
                }
                
                .cartcolor:hover {
                    border-color: #007bff;
                }
                
                .c_color1 { background-color: #ff0000; }
                .c_color2 { background-color: #00ff00; }
                .c_color3 { background-color: #0000ff; }
                .c_color4 { background-color: #ffff00; }
                .c_color5 { background-color: #ff00ff; }
                
                .selectsizee {
                    display: inline-block;
                    padding: 8px 12px;
                    border: 1px solid #ddd;
                    border-radius: 4px;
                    text-decoration: none;
                    color: #333;
                }
                
                .selectsizee:hover,
                .selectsizee.active {
                    background-color: #007bff;
                    color: white;
                    border-color: #007bff;
                }
            `}</style>
        </div>
    )
}

export default ProductDetail;