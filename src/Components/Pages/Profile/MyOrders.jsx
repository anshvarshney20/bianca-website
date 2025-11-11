import React, { useState, useEffect, useCallback } from 'react';
import ProfileSidebar from '../../Common/HomeComponents/ProfileSidebar';
import Header from '../../Common/HomeComponents/Header';
import Footer from '../../Common/HomeComponents/Footer';
import { useDispatch, useSelector } from 'react-redux';
import { callMiddleWare } from '../../httpServices/webHttpServices';
import { Link } from 'react-router-dom';
import OrderCancel from './OrderCancel';
import { t } from "i18next";

const MyOrders = () => {
  const dispatch = useDispatch();
  const [appState, setAppState] = useState({
    orders: [],
    loading: true,
    error: null,
    cancelOrder: false,
    selectedOrderForCancel: null,
    searchItem: '',
    searchEmail: '',
    searchOrderId: '',
    isSearching: false,
    currentPage: 1,
    hasMore: true,
    isLoadingMore: false,
    totalOrders: 0
  });

  const { isUserLoggedIn } = useSelector((state) => ({
    isUserLoggedIn: state?.commonSlice?.isUserLoggedIn,
  }));

  // Update state helper
  const updateState = (updates) => {
    setAppState(prev => ({ ...prev, ...updates }));
  };

  // Utility functions
  const normalizeProducts = (order) => {
    if (!order.products) return [];
    if (Array.isArray(order.products)) return order.products;
    if (typeof order.products === 'object' && order.products !== null) {
      if (order.products.productId && order.products.variantId) {
        return [order.products];
      }
      return Object.values(order.products).filter(item =>
        item && item.productId && item.variantId
      );
    }
    return [];
  };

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

  const getOrderStatusInfo = (order) => {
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

    const isDelivered = order?.status === "Delivered" || order?.status === "Completed";
    const isProcessing = order?.status === "Active" || order?.status === "Processing";

    if (hasCancelledProduct) {
      return {
        status: order?.statusMessage,
        class: "order_2",
        icon: "cancelled.png",
        text: `on ${formatDate(order.updatedAt)}`,
      };
    } else if (hasReturnedProduct) {
      return {
        status: order?.statusMessage,
        class: "order_2",
        icon: "ordericon.png",
        text: `on ${formatDate(order.updatedAt)}`,
      };
    } else if (hasPendingCancellation) {
      return {
        status: order?.statusMessage,
        class: "order_3",
        icon: "ordericon.png",
        text: t("Waiting for approval"),
      };
    } else if (isDelivered) {
      return {
        status: order?.statusMessage,
        class: "order_1",
        icon: "outoudelivery.png",
        text: `on ${formatDate(order.updatedAt)}`,
      };
    } else if (isProcessing) {
      const tracking = order.tracking || [];
      const currentStatus = tracking.find(t => t.date) || tracking[0];

      if (currentStatus?.status === "Picked") {
        return {
          status: order?.statusMessage,
          class: "order_1",
          icon: "outoudelivery.png",
          text: "Assigned to our delivery agent",
        };
      } else {
        return {
          status: order?.statusMessage || "Processing",
          class: "order_1",
          icon: "outoudelivery.png",
          text: `Order placed on ${formatDate(order.createdAt)}`,
        };
      }
    } else {
      return {
        status: order?.statusMessage || order?.status || "Processing",
        class: "order_1",
        icon: "outoudelivery.png",
        text: `Order placed on ${formatDate(order.createdAt)}`,
      };
    }
  };

  const getProductImage = (product) => {
    const images = product?.variantId?.images;
    if (Array.isArray(images) && images.length > 0) {
      return images[0]?.url || "/assets/img/product1.jpg";
    }
    return "/assets/img/product1.jpg";
  };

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

  const getTotalQuantity = (order) => {
    const products = normalizeProducts(order);
    return products.reduce((total, product) => total + (product.quantity || 0), 0);
  };

  // Fetch orders
  const getOrders = async (page = 1, isLoadMore = false) => {
    try {
      updateState(isLoadMore ? { isLoadingMore: true } : { loading: true, error: null });

      const response = await callMiddleWare({
        method: 'PATCH',
        endpoint: 'products/getOrderHistory',
        data: {
          page,
          pageSize: 10,
          ...(appState.searchItem && { serch: appState.searchItem }),
          ...(appState.searchEmail && { email: appState.searchEmail }),
          ...(appState.searchOrderId && { orderId: appState.searchOrderId })
        }
      });

      if (response?.results?.orders) {
        const newOrders = isLoadMore 
          ? [...appState.orders, ...response.results.orders]
          : response.results.orders;

        updateState({
          orders: newOrders,
          totalOrders: response.results.total || response.results.orders.length,
          hasMore: response.results.orders.length === 10,
          currentPage: page
        });
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
      updateState({ error: t("Failed to load orders. Please try again later.") });
    } finally {
      updateState({ loading: false, isLoadingMore: false });
    }
  };

  // Event handlers
  const handleCancelOrder = (order) => {
    updateState({ selectedOrderForCancel: order, cancelOrder: true });
  };

  const handleBackToOrders = () => {
    updateState({ cancelOrder: false, selectedOrderForCancel: null });
  };

  const handleOrderCancelled = () => {
    getOrders(1, false);
    updateState({ cancelOrder: false, selectedOrderForCancel: null });
  };

  const searchOrders = async () => {
    if (!appState.searchEmail && !appState.searchOrderId && !appState.searchItem) {
      updateState({ error: t("Please enter either email, order ID, or search term.") });
      return;
    }

    try {
      updateState({ isSearching: true, error: null, currentPage: 1, hasMore: true });
      await getOrders(1, false);
    } catch (error) {
      updateState({ error: "Failed to search orders. Please try again later." });
    } finally {
      updateState({ isSearching: false });
    }
  };

  const resetSearch = () => {
    updateState({
      searchEmail: '',
      searchOrderId: '',
      searchItem: '',
      error: null,
      currentPage: 1,
      hasMore: true
    });
    getOrders(1, false);
  };

  // Effects
  useEffect(() => {
    getOrders(1, false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (appState.searchItem) {
        searchOrders();
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [appState.searchItem]);

  // Order Item Component
  const OrderItem = ({ order }) => {
    const statusInfo = getOrderStatusInfo(order);
    const products = normalizeProducts(order);
    const firstProduct = products[0];
    const productAttributes = getProductAttributes(firstProduct);
    const totalItems = getTotalQuantity(order);
    const orderId = order?._id;

    const canCancelOrder = !['Cancelled', 'Return Requested', 'Returned', 'Refunded', 'Delivered']
      .includes(statusInfo.status) && 
      !products.some(p => p?.isCancelled && p?.cancelStatus === "Approved") &&
      !products.some(p => p?.isCancelled && p?.cancelStatus === "Pending") &&
      !(order?.status === "Delivered" || order?.status === "Completed");

    const handleOrderClick = () => {
      if (firstProduct) {
        // Handle order click logic
      }
    };

    return (
      <div className="col-md-12 mb-4">
        <div className="orderboxmain">
          {/* Order Header */}
          <div className="orderboxtop mb-3">
            <div className="ordetboxtopimg">
              <img src={`/assets/img/${statusInfo.icon}`} alt={statusInfo.statusMessage} loading="lazy" />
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
                    ${order.products.variantId.totalPrice}
                  </div>
                  <div className="d-flex align-items-center">
                    {productAttributes.size && (
                      <>
                        <div className="btmdetails">{t('Size')}: {productAttributes.size}</div>
                        <div className="btmdetails mx-2">|</div>
                      </>
                    )}
                    {productAttributes.colour && (
                      <>
                        <div className="btmdetails">{t('Color')}: {productAttributes.colour}</div>
                        <div className="btmdetails mx-2">|</div>
                      </>
                    )}
                    <div className="btmdetails">Qty: {totalItems}</div>
                  </div>
                </div>
              </Link>
            )}

            {/* Cancel Order Button */}
      
            {/* Status Messages */}
            {products.some(product => product?.isCancelled && product?.cancelStatus === "Pending") && (
              <div className="cancellation-status mt-2">
                <small className="text-warning">{t('Cancellation request pending approval')}</small>
              </div>
            )}

            {products.some(product => product?.isCancelled && product?.cancelStatus === "Approved") && (
              <div className="cancellation-status mt-2">
                <small className="text-success">{t('Order has been cancelled')}</small>
              </div>
            )}
          </div>

          {/* Additional Products */}
          {products.length > 1 && (
            <div className="additional-products mt-3 p-3 bg-light rounded">
              <p className="mb-2 fw-bold">+ {products.length - 1} {t('more item(s) in this order')}</p>
              {products.slice(1).map((product, index) => (
                <div key={index} className="d-flex align-items-center mb-2">
                  <div className="me-3" style={{ width: '50px', height: '50px' }}>
                    <img
                      src={getProductImage(product)}
                      alt={product?.productId?.name_en}
                      className="img-fluid rounded"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      loading="lazy"
                    />
                  </div>
                  <div>
                    <div className="small fw-medium">{product?.productId?.name_en}</div>
                    <div className="small text-muted">Qty: {product?.quantity || 1}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // Loading Skeleton
  const OrderSkeleton = () => (
    <div className="col-md-12 mb-4">
      <div className="orderboxmain">
        <div className="skeleton" style={{ height: '150px', borderRadius: '8px' }}></div>
      </div>
    </div>
  );

  // If in cancel order mode
  if (appState.cancelOrder && appState.selectedOrderForCancel) {
    return (
      <>
        <Header />
        <div className="myprofilepage py-lg-5 py-md-4 py-4">
          <div className="container">
            <div className="row">
              <ProfileSidebar />
              <div className="col-auto profilerightcol">
                <div className="mb-3">
                  <button className="btn btn-outline-secondary btn-sm" onClick={handleBackToOrders}>
                    {t('Back to Orders')}
                  </button>
                </div>
                <OrderCancel 
                  order={appState.selectedOrderForCancel}
                  onCancelSuccess={handleOrderCancelled}
                  onBack={handleBackToOrders}
                />
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="myprofilepage py-lg-5 py-md-4 py-4">
        <div className="container">
          <div className="row">
            <ProfileSidebar />
            <div className="col-auto profilerightcol">
              {/* Search Section */}
              {!isUserLoggedIn && (
                <div className="search-section mb-4 p-4 bg-light rounded">
                  <h4 className="mb-3">{t('Search Orders')}</h4>
                  <div className="row g-3 align-items-end">
                    <div className="col-md-4">
                      <input
                        type="email"
                        className="form-control"
                        placeholder="Enter customer email"
                        value={appState.searchEmail}
                        onChange={(e) => updateState({ searchEmail: e.target.value })}
                      />
                    </div>
                    <div className="col-md-4">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Enter order ID"
                        value={appState.searchOrderId}
                        onChange={(e) => updateState({ searchOrderId: e.target.value })}
                      />
                    </div>
                    <div className="col-md-4">
                      <div className="d-flex gap-2">
                        <button className="btn btn-primary flex-fill" onClick={searchOrders}>
                          {t('Search')}
                        </button>
                        <button className="btn btn-outline-secondary flex-fill" onClick={resetSearch}>
                          {t('Reset')}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Orders List */}
              <div className="profilerightpart ordersbg">
                <div className="row mb-4 align-items-center">
                  <div className="col">
                    <h2>{isUserLoggedIn ? 'All Orders' : 'My Orders'}</h2>
                    <p className="text-muted">{t('Total')}: {appState.totalOrders} {t('orders')}</p>
                  </div>
                  <div className="col-md-auto">
                    <input
                      type="search"
                      className="form-control"
                      value={appState.searchItem}
                      onChange={(e) => updateState({ searchItem: e.target.value })}
                      placeholder={t("Search for products, brands and more")}
                    />
                  </div>
                </div>

                {appState.error && (
                  <div className="alert alert-danger" role="alert">
                    {appState.error}
                  </div>
                )}

                <div className="row">
                  {appState.orders.map((order) => (
                    <OrderItem key={order._id} order={order} />
                  ))}
                </div>

                {/* Loading States */}
                {(appState.loading || appState.isLoadingMore) && (
                  <div className="row">
                    {[...Array(3)].map((_, index) => (
                      <OrderSkeleton key={index} />
                    ))}
                  </div>
                )}

                {/* No Orders */}
                {!appState.loading && appState.orders.length === 0 && (
                  <div className="text-center py-5">
                    <h4 className="text-muted">{t('No orders found')}</h4>
                    {!isUserLoggedIn && (
                      <Link to="/" className="btn btn-primary mt-3">
                        {t('Start Shopping')}
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default MyOrders;