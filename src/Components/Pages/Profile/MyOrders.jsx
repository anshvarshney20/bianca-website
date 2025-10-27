import React, { useState, useEffect, useCallback, useMemo } from 'react';
import ProfileSidebar from '../../Common/HomeComponents/ProfileSidebar';
import Header from '../../Common/HomeComponents/Header';
import Footer from '../../Common/HomeComponents/Footer';
import { useDispatch, useSelector } from 'react-redux';
import { callMiddleWare } from '../../httpServices/webHttpServices';
import { Link } from 'react-router-dom';
import OrderCancel from './OrderCancel';
import { t } from "i18next";

// Custom hook for infinite scrolling
const useInfiniteScroll = (loadMore, hasMore) => {
  const [isFetching, setIsFetching] = useState(false);

  const handleScroll = useCallback(() => {
    if (window.innerHeight + document.documentElement.scrollTop !== document.documentElement.offsetHeight || isFetching || !hasMore) {
      return;
    }
    setIsFetching(true);
  }, [isFetching, hasMore]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  useEffect(() => {
    if (!isFetching) return;
    
    const fetchMore = async () => {
      await loadMore();
      setIsFetching(false);
    };
    
    fetchMore();
  }, [isFetching, loadMore]);

  return [isFetching, setIsFetching];
};

// Memoized Order Item Component
const OrderItem = React.memo(({ 
  order, 
  isUserLoggedIn, 
  onOrderClick,
  getOrderStatusInfo,
  normalizeProducts,
  getProductImage,
  getProductAttributes,
  getTotalQuantity,
  getDisplayPrice,
  formatDate,
  getReturnWindowEnd 
}) => {
  const statusInfo = useMemo(() => getOrderStatusInfo(order), [order, getOrderStatusInfo]);
  const products = useMemo(() => normalizeProducts(order), [order, normalizeProducts]);
  const firstProduct = products[0];
  const productAttributes = useMemo(() => 
    firstProduct ? getProductAttributes(firstProduct) : {}, 
    [firstProduct, getProductAttributes]
  );
  const orderId = order?._id;
  const totalItems = useMemo(() => getTotalQuantity(order), [order, getTotalQuantity]);

  const handleOrderClick = useCallback(() => {
    if (firstProduct && onOrderClick) {
      onOrderClick(firstProduct._id, orderId);
    }
  }, [firstProduct, orderId, onOrderClick]);

  return (
    <div className="col-md-12 mb-4">
      <div className="orderboxmain">
        {/* Order Header */}
        <div className="orderboxtop mb-3">
          <div className="ordetboxtopimg">
            <img 
              src={`/assets/img/${statusInfo.icon}`} 
              alt={statusInfo.status}
              loading="lazy"
            />
          </div>
          <div className={`orderupdate ${statusInfo.class}`}>
            <h2>{statusInfo.status}</h2>
            <span>{statusInfo.text}</span>
            <div className="order-id mt-1">
              <small className="text-muted">{t('Order ID')}: {order.orderId}</small>
            </div>
            {!isUserLoggedIn && order.email && (
              <div className="customer-email mt-1">
                <small className="text-muted">{t('Customer')}: {order.email}</small>
              </div>
            )}
          </div>
        </div>

        {/* Order Products */}
        <div className="orderboxbotom">
          {firstProduct && (
            <Link
              to={`/OrderDetails/${firstProduct._id}/${orderId}`}
              className="orderdetailsmain text-decoration-none"
              onClick={handleOrderClick}
            >
              <div className="orderimgg">
                <img
                  src={getProductImage(firstProduct)}
                  alt={firstProduct?.productId?.name_en}
                  loading="lazy"
                  onError={(e) => {
                    e.target.src = "/assets/img/product1.jpg";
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
                        {t('Size')}: {productAttributes.size}
                      </div>
                      <div className="btmdetails mx-2">|</div>
                    </>
                  )}
                  {productAttributes.colour && (
                    <>
                      <div className="btmdetails">
                        {t('Color')}: {productAttributes.colour}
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

          {/* Status Messages */}
          {statusInfo.status === "Delivered" && (
            <div className="bottomnote mt-2 text-muted">
              {t('Return window closes on')} {getReturnWindowEnd(order.updatedAt)}
            </div>
          )}
          {(statusInfo.status === "Returned" || statusInfo.status === "Cancelled") && (
            <div className="mt-2 text-success">
              {t('Refund of')} ${getDisplayPrice(order.paidAmount || order.amount)} {t('processed')} {t('on')} {formatDate(order.updatedAt)}
            </div>
          )}
        </div>

        {/* Additional Products */}
        {products.length > 1 && (
          <AdditionalProducts 
            products={products.slice(1)} 
            getProductImage={getProductImage}
            getProductAttributes={getProductAttributes}
          />
        )}
      </div>
    </div>
  );
});

// Memoized Additional Products Component
const AdditionalProducts = React.memo(({ products, getProductImage, getProductAttributes }) => (
  <div className="additional-products mt-3 p-3 bg-light rounded">
    <p className="mb-2 fw-bold">
      + {products.length} {t('more item(s) in this order')}
    </p>
    <div className="row">
      {products.map((product, index) => {
        const productAttrs = getProductAttributes(product);
        return (
          <div key={`${product._id || index}-additional`} className="col-12 mb-2">
            <div className="d-flex align-items-center">
              <div className="me-3" style={{ width: '50px', height: '50px' }}>
                <img
                  src={getProductImage(product)}
                  alt={product?.productId?.name_en}
                  className="img-fluid rounded"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  loading="lazy"
                  onError={(e) => {
                    e.target.src = "/assets/img/product1.jpg";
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
                      {t('Size')}: {productAttrs.size}
                    </div>
                  )}
                  {productAttrs.colour && (
                    <div className="me-2">
                      {t('Color')}: {productAttrs.colour}
                    </div>
                  )}
                  <div>
                    {t('Qty')}: {product?.quantity || 1}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  </div>
));

// Loading Skeleton Component
const OrderSkeleton = () => (
  <div className="col-md-12 mb-4">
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
);

const MyOrders = () => {
    const dispatch = useDispatch();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [cancelOrder, setCancelOrder] = useState(false);
    const [searchItem, setsearchItem] = useState('');
    const [searchEmail, setSearchEmail] = useState('');
    const [searchOrderId, setSearchOrderId] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [totalOrders, setTotalOrders] = useState(0);

    const { isUserLoggedIn } = useSelector((state) => ({
        isUserLoggedIn: state?.commonSlice?.isUserLoggedIn,
    }));

    // Memoized utility functions
    const normalizeProducts = useCallback((order) => {
        if (!order.products) return [];

        if (Array.isArray(order.products)) {
            return order.products;
        }

        if (typeof order.products === 'object' && order.products !== null) {
            if (order.products.productId && order.products.variantId) {
                return [order.products];
            }
            return Object.values(order.products).filter(item =>
                item && item.productId && item.variantId
            );
        }

        return [];
    }, []);

    const getOrderStatusInfo = useCallback((order) => {
        const products = normalizeProducts(order);

        const hasCancelledProduct = products.some(
            (product) => product?.isCancelled && product?.cancelStatus === "Approved"
        );

        const hasReturnedProduct = products.some(
            (product) => product?.isReturned && product?.returnStatus === "Approved"
        );

        const hasPendingCancellation = products.some(
            (product) => product?.isCancelled && product?.cancelStatus === "Pending"
        );

        const hasRejectedCancellation = products.some(
            (product) => product?.isCancelled && product?.cancelStatus === "Rejected"
        );

        const hasPendingReturn = products.some(
            (product) => product?.isReturned && product?.returnStatus === "Pending"
        );

        const isDelivered = order?.status === "Delivered" || order?.status === "Completed";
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
                text: t("Waiting for approval"),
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
                text: t("Waiting for approval"),
            };
        } else if (isDelivered) {
            return {
                status: "Delivered",
                class: "order_1",
                icon: "delivered.png",
                text: `on ${formatDate(order.updatedAt)}`,
            };
        } else if (isProcessing) {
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
            return {
                status: order?.statusMessage || order?.status || "Processing",
                class: "order_1",
                icon: "processing.png",
                text: `Order placed on ${formatDate(order.createdAt)}`,
            };
        }
    }, [normalizeProducts]);

    const formatDate = useCallback((dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    }, []);

    const getReturnWindowEnd = useCallback((deliveryDate) => {
        if (!deliveryDate) return 'N/A';
        const date = new Date(deliveryDate);
        date.setDate(date.getDate() + 15);
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            day: 'numeric',
            month: 'short'
        });
    }, []);

    const getProductImage = useCallback((product) => {
        const images = product?.variantId?.images;
        if (Array.isArray(images) && images.length > 0) {
            return images[0]?.url || "/assets/img/product1.jpg";
        }
        return "/assets/img/product1.jpg";
    }, []);

    const getProductAttributes = useCallback((product) => {
        const combination = product?.variantId?.combination;
        if (!Array.isArray(combination)) return {};

        const attributes = {};
        combination.forEach((comb) => {
            const attributeName = comb.attributeId?.name_en?.toLowerCase() || 'attribute';
            attributes[attributeName] = comb.valueId?.name_en || 'N/A';
        });

        return attributes;
    }, []);

    const getTotalQuantity = useCallback((order) => {
        const products = normalizeProducts(order);
        return products.reduce((total, product) => total + (product.quantity || 0), 0);
    }, [normalizeProducts]);

    const getDisplayPrice = useCallback((amount) => {
        return (amount / 100).toFixed(2);
    }, []);

    // Fetch orders with pagination
    const getOrders = useCallback(async (page = 1, isLoadMore = false) => {
        try {
            if (isLoadMore) {
                setIsLoadingMore(true);
            } else {
                setLoading(true);
            }
            
            setError(null);
            
            const response = await callMiddleWare({
                method: 'PATCH',
                endpoint: 'products/getOrderHistory',
                data: { 
                    page, 
                    pageSize: 10,
                    ...(searchItem && { serch: searchItem }),
                    ...(searchEmail && { email: searchEmail }),
                    ...(searchOrderId && { orderId: searchOrderId })
                }
            });

            if (response && response?.results?.orders) {
                if (isLoadMore) {
                    setOrders(prev => [...prev, ...response.results.orders]);
                } else {
                    setOrders(response.results.orders);
                }
                
                setTotalOrders(response.results.total || response.results.orders.length);
                setHasMore(response.results.orders.length === 10); // Assuming 10 is pageSize
                
                if (response.results.orders.length === 0 && isLoadMore) {
                    setHasMore(false);
                }
            }
        } catch (error) {
            console.error("Error fetching orders:", error);
            setError(t("Failed to load orders. Please try again later."));
        } finally {
            setLoading(false);
            setIsLoadingMore(false);
        }
    }, [searchItem, searchEmail, searchOrderId, t]);

    // Load more orders for infinite scroll
    const loadMoreOrders = useCallback(async () => {
        if (!hasMore || isLoadingMore) return;
        const nextPage = currentPage + 1;
        setCurrentPage(nextPage);
        await getOrders(nextPage, true);
    }, [currentPage, hasMore, isLoadingMore, getOrders]);

    // Infinite scroll hook
    useInfiniteScroll(loadMoreOrders, hasMore);

    // Search orders function
    const searchOrders = useCallback(async () => {
        if (!searchEmail && !searchOrderId && !searchItem) {
            setError(t("Please enter either email, order ID, or search term."));
            return;
        }

        try {
            setIsSearching(true);
            setError(null);
            setCurrentPage(1);
            setHasMore(true);

            await getOrders(1, false);
        } catch (error) {
            console.error("Error searching orders:", error);
            setError("Failed to search orders. Please try again later.");
        } finally {
            setIsSearching(false);
        }
    }, [searchEmail, searchOrderId, searchItem, t, getOrders]);

    // Reset search function
    const resetSearch = useCallback(() => {
        setSearchEmail('');
        setSearchOrderId('');
        setsearchItem('');
        setError(null);
        setCurrentPage(1);
        setHasMore(true);
        getOrders(1, false);
    }, [getOrders]);

    // Debounced search effect
    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchItem) {
                searchOrders();
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [searchItem, searchOrders]);

    // Initial load and when search criteria change
    useEffect(() => {
        setCurrentPage(1);
        setHasMore(true);
        getOrders(1, false);
    }, [getOrders]);

    // Memoized search section
    const renderSearchSection = useMemo(() => (
        <div className="search-section mb-4 p-4 bg-light rounded">
            <h4 className="mb-3">{t('Search Orders')}</h4>
            <div className="row g-3 align-items-end">
                <div className="col-md-3">
                    <label htmlFor="searchEmail" className="form-label">{t('Email Address')}</label>
                    <input
                        type="email"
                        className="form-control"
                        id="searchEmail"
                        placeholder="Enter customer email"
                        value={searchEmail}
                        onChange={(e) => setSearchEmail(e.target.value)}
                    />
                </div>
                <div className="col-md-3">
                    <label htmlFor="searchOrderId" className="form-label">{t('Order ID')}</label>
                    <input
                        type="text"
                        className="form-control"
                        id="searchOrderId"
                        placeholder="Enter order ID"
                        value={searchOrderId}
                        onChange={(e) => setSearchOrderId(e.target.value)}
                    />
                </div>
                <div className="col-md-3">
                    <label htmlFor="searchItem" className="form-label">{t('Search Products')}</label>
                    <input
                        type="search"
                        className="form-control"
                        id="searchItem"
                        placeholder="Search products, brands"
                        value={searchItem}
                        onChange={(e) => setsearchItem(e.target.value)}
                    />
                </div>
                <div className="col-md-3">
                    <div className="d-flex gap-2 flex-wrap">
                        <button
                            className="btn btn-primary flex-fill"
                            onClick={searchOrders}
                            disabled={isSearching || (!searchEmail && !searchOrderId && !searchItem)}
                        >
                            {isSearching ? t('Searching...') : t('Search Orders')}
                        </button>
                        <button
                            className="btn btn-outline-secondary flex-fill"
                            onClick={resetSearch}
                            disabled={isSearching}
                        >
                            {t('Reset')}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    ), [searchEmail, searchOrderId, searchItem, isSearching, t, searchOrders, resetSearch]);

    // Memoized orders list
    const renderOrdersList = useMemo(() => (
        <div className="profilerightpart ordersbg">
            <div className="row mb-4 align-items-center">
                <div className="col">
                    <div className="profileheadings">
                        <h2>{isUserLoggedIn ? 'All Orders' : 'My Orders'}</h2>
                        <p className="text-muted">
                            {t('Total')}: {totalOrders} {t('orders')}
                            {hasMore && !loading && ' • ' + t('Scroll to load more')}
                        </p>
                    </div>
                </div>
                <div className="col-md-auto mt-md-0 mt-2 proflebtns">
                    <div className="row">
                        <div className="col-md-auto">
                            <form className="profileheadsearch" onSubmit={(e) => e.preventDefault()}>
                                <input
                                    type="search"
                                    className="form-control"
                                    value={searchItem}
                                    onChange={(e) => setsearchItem(e.target.value)}
                                    placeholder={t("Search for products, brands and more")}
                                />
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            {error && (
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            )}

            <div className="row">
                {orders.map((order) => (
                    <OrderItem
                        key={order._id}
                        order={order}
                        isUserLoggedIn={isUserLoggedIn}
                        getOrderStatusInfo={getOrderStatusInfo}
                        normalizeProducts={normalizeProducts}
                        getProductImage={getProductImage}
                        getProductAttributes={getProductAttributes}
                        getTotalQuantity={getTotalQuantity}
                        getDisplayPrice={getDisplayPrice}
                        formatDate={formatDate}
                        getReturnWindowEnd={getReturnWindowEnd}
                    />
                ))}
            </div>

            {/* Loading states */}
            {(loading || isLoadingMore) && (
                <div className="row">
                    {[...Array(loading ? 3 : 2)].map((_, index) => (
                        <OrderSkeleton key={`skeleton-${index}`} />
                    ))}
                </div>
            )}

            {/* No orders message */}
            {!loading && orders.length === 0 && (
                <div className="text-center py-5">
                    <div className="empty-state">
                        <h4 className="text-muted">{t('No orders found')}</h4>
                        <p className="text-muted">
                            {isUserLoggedIn ? t('No orders found with the given search criteria.') : t("You haven't placed any orders yet.")}
                        </p>
                        {!isUserLoggedIn && (
                            <Link to="/" className="btn btn-primary mt-3">
                                {t('Start Shopping')}
                            </Link>
                        )}
                    </div>
                </div>
            )}

            {/* End of results message */}
            {!hasMore && orders.length > 0 && (
                <div className="text-center py-4">
                    <p className="text-muted">{t('All orders loaded')} ✅</p>
                </div>
            )}
        </div>
    ), [
        orders, loading, isLoadingMore, error, hasMore, totalOrders, isUserLoggedIn, 
        searchItem, t, getOrderStatusInfo, normalizeProducts, getProductImage, 
        getProductAttributes, getTotalQuantity, getDisplayPrice, formatDate, getReturnWindowEnd
    ]);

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
                                {!isUserLoggedIn && renderSearchSection}
                                {renderOrdersList}
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <Footer />

            <style jsx>{`
                .skeleton {
                    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
                    background-size: 200% 100%;
                    animation: loading 1.5s infinite;
                    border-radius: 4px;
                }
                
                @keyframes loading {
                    0% { background-position: 200% 0; }
                    100% { background-position: -200% 0; }
                }
                
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                
                .orderboxmain {
                    border: 1px solid #e0e0e0;
                    border-radius: 8px;
                    padding: 20px;
                    margin-bottom: 20px;
                    background: white;
                    animation: fadeIn 0.3s ease-out;
                    transition: transform 0.2s ease, box-shadow 0.2s ease;
                }
                
                .orderboxmain:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                }
                
                .profilerightcol {
                    flex: 1;
                    min-width: 0;
                }
                
                .order_1 h2 { color: #28a745; }
                .order_2 h2 { color: #dc3545; }
                .order_3 h2 { color: #ffc107; }
                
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
                    transition: opacity 0.2s ease;
                }
                
                .orderdetailsmain:hover {
                    opacity: 0.8;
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
                    animation: fadeIn 0.5s ease-out;
                }
                
                .search-section {
                    border: 1px solid #dee2e6;
                    border-radius: 8px;
                    animation: fadeIn 0.3s ease-out;
                }
                
                /* Smooth scrolling */
                html {
                    scroll-behavior: smooth;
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
                    
                    .search-section .row {
                        flex-direction: column;
                    }
                    
                    .search-section .col-md-3 {
                        width: 100%;
                        margin-bottom: 15px;
                    }
                }
            `}</style>
        </>
    );
};

export default React.memo(MyOrders);