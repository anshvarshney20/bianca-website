import React, { useState, useEffect } from 'react';
import ProfileSidebar from '../../Common/HomeComponents/ProfileSidebar';
import Header from '../../Common/HomeComponents/Header';
import Footer from '../../Common/HomeComponents/Footer';
import { useDispatch } from 'react-redux';
import { callMiddleWare } from '../../httpServices/webHttpServices';
import { Link } from 'react-router-dom';
import OrderCancel from './OrderCancel';

const MyOrders = () => {
    const dispatch = useDispatch();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [cancelOrder, setCancelOrder] = useState(false);

    const getOrders = async () => {
        try {
            setLoading(true);
            const response = await callMiddleWare({
                method: 'PATCH',
                endpoint: 'products/getOrderHistory',
                data: { page: 1, pageSize: 10 }
            });

            if (response && response?.results?.orders) {
                setOrders(response.results.orders);
            }
        } catch (error) {
            console.error("Error fetching orders:", error);
            setError("Failed to load orders. Please try again later.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        getOrders();
    }, []);

    // Function to normalize products into an array
    const normalizeProducts = (order) => {
        if (!order.products) return [];
        
        // If products is already an array, return it
        if (Array.isArray(order.products)) {
            return order.products;
        }
        
        // If products is an object, convert it to array
        if (typeof order.products === 'object' && order.products !== null) {
            // Check if it has the structure of a single product
            if (order.products.productId && order.products.variantId) {
                return [order.products];
            }
            // If it's a different structure, try to extract products
            return Object.values(order.products).filter(item => 
                item && item.productId && item.variantId
            );
        }
        
        return [];
    };

    // Function to determine order status display based on actual order data
    const getOrderStatusInfo = (order) => {
        const products = normalizeProducts(order);

        // Check if any product in the order is cancelled and approved
        const hasCancelledProduct = products.some(
            (product) => product?.isCancelled && product?.cancelStatus === "Approved"
        );

        // Check if any product in the order is returned and approved
        const hasReturnedProduct = products.some(
            (product) => product?.isReturned && product?.returnStatus === "Approved"
        );

        // Check if any product has pending cancellation
        const hasPendingCancellation = products.some(
            (product) => product?.isCancelled && product?.cancelStatus === "Pending"
        );

        // Check if any product has rejected cancellation
        const hasRejectedCancellation = products.some(
            (product) => product?.isCancelled && product?.cancelStatus === "Rejected"
        );

        // Check if any product has pending return
        const hasPendingReturn = products.some(
            (product) => product?.isReturned && product?.returnStatus === "Pending"
        );

        // Check if order is delivered
        const isDelivered = order?.status === "Delivered" || order?.status === "Completed";

        // Check if order is active/processing
        const isProcessing = order?.status === "Active" || order?.status === "Processing";

        if (hasCancelledProduct) {
            return {
                status: "Cancelled",
                class: "order_2",
                icon: "cancelled.png",
                text: `on ${formatDate(order.updatedAt)}`,
            };
        } else if (hasReturnedProduct) {
            return {
                status: "Returned",
                class: "order_2",
                icon: "returned.png",
                text: `on ${formatDate(order.updatedAt)}`,
            };
        } else if (hasPendingCancellation) {
            return {
                status: "Cancellation Pending",
                class: "order_3",
                icon: "pending.png",
                text: "Waiting for approval",
            };
        } else if (hasRejectedCancellation) {
            return {
                status: "Cancellation Rejected",
                class: "order_2",
                icon: "cancelled.png",
                text: `on ${formatDate(order.updatedAt)}`,
            };
        } else if (hasPendingReturn) {
            return {
                status: "Return Pending",
                class: "order_3",
                icon: "pending.png",
                text: "Waiting for approval",
            };
        } else if (isDelivered) {
            return {
                status: "Delivered",
                class: "order_1",
                icon: "delivered.png",
                text: `on ${formatDate(order.updatedAt)}`,
            };
        } else if (isProcessing) {
            // Check tracking status for more specific status
            const tracking = order.tracking || [];
            const currentStatus = tracking.find(t => t.date) || tracking[0];
            
            if (currentStatus?.status === "Picked") {
                return {
                    status: "Out for Delivery",
                    class: "order_1",
                    icon: "outfordelivery.png",
                    text: "Assigned to our delivery agent",
                };
            } else {
                return {
                    status: currentStatus?.message || "Processing",
                    class: "order_1",
                    icon: "processing.png",
                    text: `Order placed on ${formatDate(order.createdAt)}`,
                };
            }
        } else {
            // Default status
            return {
                status: order?.statusMessage || order?.status || "Processing",
                class: "order_1",
                icon: "processing.png",
                text: `Order placed on ${formatDate(order.createdAt)}`,
            };
        }
    };

    // Format date to display in a user-friendly way
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    // Calculate return window end date (15 days from delivery)
    const getReturnWindowEnd = (deliveryDate) => {
        if (!deliveryDate) return 'N/A';
        const date = new Date(deliveryDate);
        date.setDate(date.getDate() + 15);
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            day: 'numeric',
            month: 'short'
        });
    };

    // Get product image from variant
    const getProductImage = (product) => {
        const images = product?.variantId?.images;
        if (Array.isArray(images) && images.length > 0) {
            return images[0]?.url || "assets/img/product1.jpg";
        }
        return "assets/img/product1.jpg";
    };

    // Get product attributes from variant combination
    const getProductAttributes = (product) => {
        const combination = product?.variantId?.combination;
        if (!Array.isArray(combination)) return {};

        const attributes = {};
        combination.forEach((comb) => {
            const attributeName = comb.attributeId?.name_en?.toLowerCase() || 'attribute';
            attributes[attributeName] = comb.valueId?.name_en || 'N/A';
        });

        return attributes;
    };

    // Get total quantity of all products in an order
    const getTotalQuantity = (order) => {
        const products = normalizeProducts(order);
        return products.reduce((total, product) => total + (product.quantity || 0), 0);
    };

    // Get display price (convert from cents to dollars)
    const getDisplayPrice = (amount) => {
        return (amount / 100).toFixed(2);
    };

    return (
        <>
            <Header />
            <div className="myprofilepage py-lg-5 py-md-4 py-4">
                <div className="container">
                    <div className="row">
                        <ProfileSidebar />
                        {cancelOrder ? (
                            <OrderCancel />
                        ) : (
                            <div className="col-auto profilerightcol">
                                <div className="profilerightpart ordersbg">
                                    <div className="row mb-4 align-items-center">
                                        <div className="col">
                                            <div className="profileheadings">
                                                <h2>All Orders</h2>
                                                <p className="text-muted">Total: {orders.length} orders</p>
                                            </div>
                                        </div>
                                        <div className="col-md-auto mt-md-0 mt-2 proflebtns">
                                            <div className="row">
                                                <div className="col-md-auto">
                                                    <form className="profileheadsearch" action="#">
                                                        <input 
                                                            type="search" 
                                                            className="form-control" 
                                                            placeholder="Search for products, brands and more" 
                                                        />
                                                    </form>
                                                </div>
                                                <div className="col-md-auto mt-md-0 mt-2">
                                                    <div className="dropdown filterdropdown">
                                                        <button 
                                                            type="button" 
                                                            id="dropdownMenuButton1" 
                                                            data-bs-toggle="dropdown" 
                                                            aria-expanded="false"
                                                        >
                                                            <img src="assets/img/filtyer.png" alt="Filter" /> Filter
                                                        </button>
                                                        <ul className="dropdown-menu" aria-labelledby="dropdownMenuButton1">
                                                            <li><a className="dropdown-item" href="#">All Orders</a></li>
                                                            <li><a className="dropdown-item" href="#">Active</a></li>
                                                            <li><a className="dropdown-item" href="#">Delivered</a></li>
                                                            <li><a className="dropdown-item" href="#">Cancelled</a></li>
                                                            <li><a className="dropdown-item" href="#">Returned</a></li>
                                                        </ul>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {error && (
                                        <div className="alert alert-danger" role="alert">
                                            {error}
                                        </div>
                                    )}

                                    {loading ? (
                                        // Loading skeleton
                                        <div className="row">
                                            {[...Array(3)].map((_, index) => (
                                                <div key={index} className="col-md-12 mb-4">
                                                    <div className="orderboxmain">
                                                        <div className="orderboxtop mb-3">
                                                            <div className="ordetboxtopimg skeleton" 
                                                                style={{ width: '50px', height: '50px', borderRadius: '50%' }}></div>
                                                            <div className="orderupdate">
                                                                <h2 className="skeleton" style={{ width: '150px', height: '20px' }}></h2>
                                                                <span className="skeleton" style={{ width: '200px', height: '16px' }}></span>
                                                            </div>
                                                        </div>
                                                        <div className="orderboxbotom">
                                                            <div className="orderdetailsmain">
                                                                <div className="orderimgg">
                                                                    <div className="skeleton" style={{ width: '80px', height: '80px' }}></div>
                                                                </div>
                                                                <div className="orderdetailsright">
                                                                    <span className="skeleton" style={{ width: '60px', height: '16px' }}></span>
                                                                    <div className="productnaam skeleton" style={{ width: '180px', height: '20px' }}></div>
                                                                    <div className="pricecart skeleton" style={{ width: '80px', height: '20px' }}></div>
                                                                    <div className="d-flex align-items-center">
                                                                        <div className="btmdetails skeleton" style={{ width: '50px', height: '16px' }}></div>
                                                                        <div className="btmdetails mx-2 skeleton" style={{ width: '10px', height: '16px' }}></div>
                                                                        <div className="btmdetails skeleton" style={{ width: '50px', height: '16px' }}></div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="skeleton mt-3" style={{ width: '120px', height: '40px', borderRadius: '4px' }}></div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : orders.length > 0 ? (
                                        // Orders list
                                        <div className="row">
                                            {orders.map((order) => {
                                                const statusInfo = getOrderStatusInfo(order);
                                                const products = normalizeProducts(order);
                                                const firstProduct = products[0];
                                                const productAttributes = firstProduct ? getProductAttributes(firstProduct) : {};
                                                const orderId = order?._id;
                                                const totalItems = getTotalQuantity(order);

                                                return (
                                                    <div key={order._id} className="col-md-12 mb-4">
                                                        <div className="orderboxmain">
                                                            {/* Order Header */}
                                                            <div className="orderboxtop mb-3">
                                                                <div className="ordetboxtopimg">
                                                                    <img src={`/assets/img/${statusInfo.icon}`} alt={statusInfo.status} />
                                                                </div>
                                                                <div className={`orderupdate ${statusInfo.class}`}>
                                                                    <h2>{statusInfo.status}</h2>
                                                                    <span>{statusInfo.text}</span>
                                                                    <div className="order-id mt-1">
                                                                        <small className="text-muted">Order ID: {order.orderId}</small>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Order Products */}
                                                            <div className="orderboxbotom">
                                                                {firstProduct && (
                                                                    <Link 
                                                                        to={`/OrderDetails/${firstProduct._id}/${orderId}`} 
                                                                        className="orderdetailsmain text-decoration-none"
                                                                    >
                                                                        <div className="orderimgg">
                                                                            <img 
                                                                                src={getProductImage(firstProduct)} 
                                                                                alt={firstProduct?.productId?.name_en} 
                                                                                onError={(e) => {
                                                                                    e.target.src = "assets/img/product1.jpg";
                                                                                }}
                                                                            />
                                                                        </div>
                                                                        <div className="orderdetailsright">
                                                                            <span className="brand-name">
                                                                                {firstProduct?.productId?.brandId?.name_en || 'Brand'}
                                                                            </span>
                                                                            <div className="productnaam">
                                                                                {firstProduct?.productId?.name_en || 'Product Name'}
                                                                            </div>
                                                                            <div className="pricecart">
                                                                                ${getDisplayPrice(order.paidAmount || order.amount)}
                                                                            </div>
                                                                            <div className="d-flex align-items-center">
                                                                                {productAttributes.size && (
                                                                                    <>
                                                                                        <div className="btmdetails">
                                                                                            Size: {productAttributes.size}
                                                                                        </div>
                                                                                        <div className="btmdetails mx-2">|</div>
                                                                                    </>
                                                                                )}
                                                                                {productAttributes.colour && (
                                                                                    <>
                                                                                        <div className="btmdetails">
                                                                                            Color: {productAttributes.colour}
                                                                                        </div>
                                                                                        <div className="btmdetails mx-2">|</div>
                                                                                    </>
                                                                                )}
                                                                                <div className="btmdetails">
                                                                                    Qty: {totalItems}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </Link>
                                                                )}

                                                                {/* Action Buttons */}
                                                                <div className="order-actions mt-3">
                                                                    {statusInfo.status === "Processing" || statusInfo.status === "Out for Delivery" ? (
                                                                        <button 
                                                                            className="btn btn-outline-danger btn-sm"
                                                                            onClick={() => setCancelOrder(true)}
                                                                        >
                                                                            Cancel Order
                                                                        </button>
                                                                    ) : statusInfo.status === "Delivered" ? (
                                                                        <div className="d-flex gap-2">
                                                                            <button className="btn btn-outline-primary btn-sm">
                                                                                Buy Again
                                                                            </button>
                                                                            <button className="btn btn-outline-secondary btn-sm">
                                                                                Rate & Review
                                                                            </button>
                                                                        </div>
                                                                    ) : null}
                                                                </div>

                                                                {/* Status Messages */}
                                                                {statusInfo.status === "Delivered" && (
                                                                    <div className="bottomnote mt-2 text-muted">
                                                                        Return window closes on {getReturnWindowEnd(order.updatedAt)}
                                                                    </div>
                                                                )}
                                                                {(statusInfo.status === "Returned" || statusInfo.status === "Cancelled") && (
                                                                    <div className="bottomnote mt-2 text-success">
                                                                        Refund of ${getDisplayPrice(order.paidAmount || order.amount)} processed on {formatDate(order.updatedAt)}
                                                                    </div>
                                                                )}
                                                            </div>

                                                            {/* Additional Products */}
                                                            {products.length > 1 && (
                                                                <div className="additional-products mt-3 p-3 bg-light rounded">
                                                                    <p className="mb-2 fw-bold">
                                                                        + {products.length - 1} more item(s) in this order
                                                                    </p>
                                                                    <div className="row">
                                                                        {products.slice(1).map((product, index) => {
                                                                            const productAttrs = getProductAttributes(product);
                                                                            return (
                                                                                <div key={index} className="col-12 mb-2">
                                                                                    <div className="d-flex align-items-center">
                                                                                        <div className="me-3" style={{ width: '50px', height: '50px' }}>
                                                                                            <img
                                                                                                src={getProductImage(product)}
                                                                                                alt={product?.productId?.name_en}
                                                                                                className="img-fluid rounded"
                                                                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                                                                onError={(e) => {
                                                                                                    e.target.src = "assets/img/product1.jpg";
                                                                                                }}
                                                                                            />
                                                                                        </div>
                                                                                        <div className="flex-grow-1">
                                                                                            <div className="productnaam small fw-medium">
                                                                                                {product?.productId?.name_en}
                                                                                            </div>
                                                                                            <div className="d-flex align-items-center text-muted small">
                                                                                                {productAttrs.size && (
                                                                                                    <div className="me-2">
                                                                                                        Size: {productAttrs.size}
                                                                                                    </div>
                                                                                                )}
                                                                                                {productAttrs.colour && (
                                                                                                    <div className="me-2">
                                                                                                        Color: {productAttrs.colour}
                                                                                                    </div>
                                                                                                )}
                                                                                                <div>
                                                                                                    Qty: {product?.quantity || 1}
                                                                                                </div>
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>
                                                                                </div>
                                                                            );
                                                                        })}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        // No orders message
                                        <div className="text-center py-5">
                                            <div className="empty-state">
                                                <img src="assets/img/empty-orders.png" alt="No orders" className="mb-4" style={{width: '120px', opacity: '0.7'}} />
                                                <h4 className="text-muted">No orders found</h4>
                                                <p className="text-muted">You haven't placed any orders yet.</p>
                                                <Link to="/products" className="btn btn-primary mt-3">
                                                    Start Shopping
                                                </Link>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <Footer />

            <style jsx>{`
                .skeleton {
                    background-color: #e0e0e0;
                    animation: pulse 1.5s infinite;
                    border-radius: 4px;
                }
                
                @keyframes pulse {
                    0% { opacity: 1; }
                    50% { opacity: 0.5; }
                    100% { opacity: 1; }
                }
                
                .profilerightcol {
                    flex: 1;
                    min-width: 0;
                }
                
                .order_1 h2 { color: #28a745; }
                .order_2 h2 { color: #dc3545; }
                .order_3 h2 { color: #ffc107; }
                
                .orderboxmain {
                    border: 1px solid #e0e0e0;
                    border-radius: 8px;
                    padding: 20px;
                    margin-bottom: 20px;
                    background: white;
                }
                
                .orderboxtop {
                    display: flex;
                    align-items: center;
                    padding-bottom: 15px;
                    border-bottom: 1px solid #f0f0f0;
                }
                
                .ordetboxtopimg {
                    margin-right: 15px;
                }
                
                .ordetboxtopimg img {
                    width: 50px;
                    height: 50px;
                    border-radius: 50%;
                    object-fit: cover;
                }
                
                .orderdetailsmain {
                    display: flex;
                    align-items: center;
                    text-decoration: none;
                    color: inherit;
                }
                
                .orderimgg {
                    margin-right: 15px;
                }
                
                .orderimgg img {
                    width: 80px;
                    height: 80px;
                    object-fit: cover;
                    border-radius: 4px;
                }
                
                .brand-name {
                    font-size: 0.9rem;
                    color: #666;
                    font-weight: 500;
                }
                
                .productnaam {
                    font-size: 1.1rem;
                    font-weight: 600;
                    margin: 5px 0;
                }
                
                .pricecart {
                    font-size: 1.2rem;
                    font-weight: 700;
                    color: #2c5aa0;
                }
                
                .btmdetails {
                    font-size: 0.9rem;
                    color: #666;
                }
                
                .bottomnote {
                    font-size: 0.9rem;
                    padding: 8px 12px;
                    border-radius: 4px;
                    background-color: #f8f9fa;
                }
                
                .additional-products {
                    border-left: 4px solid #2c5aa0;
                }
                
                @media (max-width: 768px) {
                    .orderboxtop {
                        flex-direction: column;
                        align-items: flex-start;
                    }
                    
                    .ordetboxtopimg {
                        margin-right: 0;
                        margin-bottom: 10px;
                    }
                    
                    .orderdetailsmain {
                        flex-direction: column;
                        align-items: flex-start;
                    }
                    
                    .orderimgg {
                        margin-right: 0;
                        margin-bottom: 15px;
                    }
                    
                    .order-actions .btn {
                        width: 100%;
                        margin-bottom: 5px;
                    }
                }
            `}</style>
        </>
    );
};

export default MyOrders;