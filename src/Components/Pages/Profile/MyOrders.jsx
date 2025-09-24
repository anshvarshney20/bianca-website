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
    const [cancelOrder,setCancelOrder] = useState(false)
    const [] = useState(false)
    const getOrders = async () => { 
        try {
            setLoading(true);
            const response = await callMiddleWare({
                method: 'PATCH',
                endpoint: 'products/getOrders',
                data: { page: 1, pageSize: 10 }
            });
            
            if (response && response.results.orders) {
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
    
    // Function to determine order status display based on actual order data
    const getOrderStatusInfo = (order) => {
        // Check if any product in the order is cancelled
        const hasCancelledProduct = order.products.some(product => 
            product.isCancelled && product.cancelStatus === "Approved"
        );
        
        // Check if any product in the order is returned
        const hasReturnedProduct = order.products.some(product => 
            product.isReturned && product.returnStatus === "Approved"
        );
        
        // Check if order is delivered (you might need to adjust this based on your actual status field)
        const isDelivered = order.status === "Delivered" || order.status === "Completed";
        
        // Check if order is active/processing
        const isProcessing = order.status === "Active" || order.status === "Processing";
        
        if (hasCancelledProduct) {
            return {
                status: "Cancelled",
                class: "order_2",
                icon: "cancelled.png",
                text: `on ${formatDate(order.updatedAt)}`
            };
        } else if (hasReturnedProduct) {
            return {
                status: "Returned",
                class: "order_2",
                icon: "returned.png",
                text: `on ${formatDate(order.updatedAt)}`
            };
        } else if (isDelivered) {
            return {
                status: "Delivered",
                class: "order_1",
                icon: "outoudelivery.png",
                text: `on ${formatDate(order.updatedAt)}`
            };
        } else if (isProcessing) {
            return {
                status: "Out for delivery",
                class: "order_1",
                icon: "outoudelivery.png",
                text: "Assigned to our delivery agent"
            };
        } else {
            // Default status
            return {
                status: order.status || "Processing",
                class: "order_1",
                icon: "outoudelivery.png",
                text: `Order placed on ${formatDate(order.createdAt)}`
            };
        }
    };
    
    // Format date to display in a user-friendly way
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            weekday: 'short', 
            day: 'numeric', 
            month: 'short' 
        });
    };
    
    // Calculate return window end date (assuming 15 days from delivery)
    const getReturnWindowEnd = (deliveryDate) => {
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
        if (product.variantId && product.variantId.images && product.variantId.images.length > 0) {
            return product.variantId.images[0].url;
        }
        return "assets/img/product1.jpg"; // Fallback image
    };
    
    // Get product attributes from variant combination
    const getProductAttributes = (product) => {
        if (!product.variantId || !product.variantId.combination) return {};
        
        const attributes = {};
        product.variantId.combination.forEach(comb => {
            // You would need to map attributeId to actual attribute names
            // This is a simplified version
            if (comb.attributeId === "67f77ee42089d1071ab8181c") {
                attributes.size = comb.valueId;
            } else if (comb.attributeId === "67f77f4d2089d1071ab81841") {
                attributes.color = comb.valueId;
            }
        });
        
        return attributes;
    };

    return (
        <>
            <Header />
            <div className="myprofilepage py-lg-5 py-md-4 py-4">
                <div className="container">
                    <div className="row">
                        <ProfileSidebar />
                         {
              cancelOrder ? (
<OrderCancel/>  
              ) : (
                        <div className="col-auto profilerightcol">
                            <div className="profilerightpart ordersbg">
                                <div className="row mb-4 align-items-center">
                                    <div className="col">
                                        <div className="profileheadings">
                                            <h2>All Orders</h2>
                                        </div>
                                    </div>
                                    <div className="col-md-auto mt-md-0 mt-2 proflebtns">
                                        <div className="row">
                                            <div className="col-md-auto">
                                                <form className="profileheadsearch" action="#">
                                                    <input type="search" className="form-control" placeholder="Search for products, brands and more" />
                                                </form>
                                            </div>
                                            <div className="col-md-auto mt-md-0 mt-2">
                                                <div className="dropdown filterdropdown">
                                                    <button className type="button" id="dropdownMenuButton1" data-bs-toggle="dropdown" aria-expanded="false">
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
                                        {[...Array(4)].map((_, index) => (
                                            <div key={index} className="col-md-12 mb-3">
                                                <div className="orderboxmain">
                                                    <div className="orderboxtop mb-3">
                                                        <div className="ordetboxtopimg skeleton" style={{width: '50px', height: '50px', borderRadius: '50%'}}></div>
                                                        <div className="orderupdate">
                                                            <h2 className="skeleton" style={{width: '150px', height: '20px'}}></h2>
                                                            <span className="skeleton" style={{width: '200px', height: '16px'}}></span>
                                                        </div>
                                                    </div>
                                                    <div className="orderboxbotom">
                                                        <div className="orderdetailsmain">
                                                            <div className="orderimgg">
                                                                <div className="skeleton" style={{width: '80px', height: '80px'}}></div>
                                                            </div>
                                                            <div className="orderdetailsright">
                                                                <span className="skeleton" style={{width: '60px', height: '16px'}}></span>
                                                                <div className="productnaam skeleton" style={{width: '180px', height: '20px'}}></div>
                                                                <div className="pricecart skeleton" style={{width: '80px', height: '20px'}}></div>
                                                                <div className="d-flex align-items-center">
                                                                    <div className="btmdetails skeleton" style={{width: '50px', height: '16px'}}></div>
                                                                    <div className="btmdetails mx-2 skeleton" style={{width: '10px', height: '16px'}}></div>
                                                                    <div className="btmdetails skeleton" style={{width: '50px', height: '16px'}}></div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="skeleton mt-3" style={{width: '120px', height: '40px', borderRadius: '4px'}}></div>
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
                                            const firstProduct = order.products[0];
                                            const productAttributes = getProductAttributes(firstProduct);
const productId = order?.products?.[0]?._id
const orderId = order?._id
console.log(order)                                         
                                            return (
                                                <div key={order._id} className="col-md-12 mb-3">
                                                    <div className="orderboxmain">
                                                        <div className="orderboxtop mb-3">
                                                            <div className="ordetboxtopimg">
                                                                <img src={`assets/img/${statusInfo.icon}`} alt={statusInfo.status} />
                                                            </div>
                                                            <div className={`orderupdate ${statusInfo.class}`}>
                                                                <h2>{statusInfo.status}</h2>
                                                                <span>{statusInfo.text}</span>
                                                            </div>
                                                        </div>
                                                        <div className="orderboxbotom">
                                                            <Link to={`/OrderDetails/${productId}/${orderId}`} className="orderdetailsmain">
                                                                <div className="orderimgg">
                                                                    <img src={getProductImage(firstProduct)} alt={firstProduct?.productId?.name_en} />
                                                                </div>
                                                                <div className="orderdetailsright">
                                                                    <span>{firstProduct?.productId?.brandId?.name_en || 'Brand'}</span>
                                                                    <div className="productnaam">{firstProduct?.productId?.name_en || 'Product Name'}</div>
                                                                    <div className="pricecart">
                                                                        $ {(order.amount / 100).toFixed(2)}
                                                                    </div>
                                                                    <div className="d-flex align-items-center">
                                                                        {productAttributes.size && (
                                                                            <>
                                                                                <div className="btmdetails">
                                                                                    Size: {productAttributes.size}
                                                                                </div>
                                                                                <div className="btmdetails mx-2">
                                                                                    |
                                                                                </div>
                                                                            </>
                                                                        )}
                                                                        <div className="btmdetails">
                                                                            Qty: {firstProduct?.quantity || 1}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </Link>
                                                            {(statusInfo.status === "Out for delivery") && (
                                                                <div className="cancelorderbtns mt-3">
                                                                    <a onClick={()=>setCancelOrder(true)} style={{cursor:'pointer'}}>Cancel Order</a>
                                                                </div>
                                                            )}
                                                            {(statusInfo.status === "Delivered") && (
                                                                <div className="bottomnote mt-2">
                                                                    Return window closed on {getReturnWindowEnd(order.updatedAt)}
                                                                </div>
                                                            )}
                                                            {(statusInfo.status === "Returned" || statusInfo.status === "Cancelled") && (
                                                                <div className="bottomnote mt-2">
                                                                    Your refund of ${(order.amount / 100).toFixed(2)} has been processed successfully on {formatDate(order.updatedAt)}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                    
                                                    {/* Show additional products if there are more than one */}
                                                    {order.products.length > 1 && (
                                                        <div className="additional-products mt-3">
                                                            {/* <p className="mb-2">+ {order.products.length - 1} more item(s)</p> */}
                                                            <div className="row">
                                                                {order.products.slice(1).map((product, index) => {
                                                                    const productAttrs = getProductAttributes(product);
                                                                    
                                                                    return (
                                                                        <div key={index} className="col-12 mb-2">
                                                                            <div className="d-flex align-items-center">
                                                                                <div className="me-3" style={{width: '50px', height: '50px'}}>
                                                                                    <img 
                                                                                        src={getProductImage(product)} 
                                                                                        alt={product?.productId?.name_en} 
                                                                                        className="img-fluid"
                                                                                        style={{width: '100%', height: '100%', objectFit: 'cover'}}
                                                                                    />
                                                                                </div>
                                                                                <div className="flex-grow-1">
                                                                                    <div className="productnaam small">{product?.productId?.name_en}</div>
                                                                                    <div className="d-flex align-items-center">
                                                                                        {productAttrs.size && (
                                                                                            <div className="btmdetails small me-2">
                                                                                                Size: {productAttrs.size}
                                                                                            </div>
                                                                                        )}
                                                                                        <div className="btmdetails small">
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
                                            );
                                        })}
                                    </div>
                                ) : (
                                    // No orders message
                                    <div className="text-center py-5">
                                        <h4>No orders found</h4>
                                        <p>You haven't placed any orders yet.</p>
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
                
                .profilerightcol {
                    flex: 1;
                    min-width: 0;
                }
                
                .order_1 h2 {
                    color: #28a745; /* Green for positive status */
                }
                
                .order_2 h2 {
                    color: #dc3545; /* Red for negative status */
                }
                
                .additional-products {
                    padding: 15px;
                    background-color: #f8f9fa;
                    border-radius: 8px;
                    border-left: 3px solid #007bff;
                }
                
                @media (max-width: 768px) {
                    .profilerightcol {
                        width: 100%;
                    }
                    
                    .orderdetailsmain {
                        flex-direction: column;
                    }
                    
                    .orderimgg {
                        margin-right: 0;
                        margin-bottom: 15px;
                    }
                    
                    .additional-products {
                        padding: 10px;
                    }
                }
            `}</style>
        </>
    )
}

export default MyOrders;