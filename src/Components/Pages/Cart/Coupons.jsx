import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getCart, setScreenState } from "../../app/serviceSlices/commonSlice";
import { callMiddleWare } from "../../httpServices/webHttpServices";

const Coupons = ({ selectedAddress, makeDefaultAddress, setCoupleApplicable }) => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [applyingCoupon, setApplyingCoupon] = useState(null);
  const dispatch = useDispatch();
  const { cartState, screenState } = useSelector((state) => ({
    cartState: state?.commonSlice?.cartState,
    screenState: state?.commonSlice?.screenState || "Cart",
  }));

  const subtotal = cartState?.carts?.price;
  const discounts = cartState?.carts?.discountPrice;
  const tax = cartState?.carts?.taxPrice;
  const grandTotal = subtotal - discounts + tax;

  const formatPrice = (n) => (Number(n) ? Number(n).toFixed(2) : "0.00");

  // Format date for display
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Check if coupon is currently valid
  const isCouponValid = (coupon) => {
    const now = new Date();
    const validFrom = new Date(coupon.valid_from);
    const validTill = new Date(coupon.valid_till);
    return now >= validFrom && now <= validTill && coupon.status === true;
  };

  // Check if coupon meets minimum order requirement
  const meetsMinimumOrder = (coupon) => {
    return grandTotal >= coupon.minOrder;
  };

  // Calculate discount amount for display
  const getDiscountDisplay = (coupon) => {
    if (coupon.type === "Percentage") {
      return `${coupon.percentage}% OFF`;
    } else if (coupon.type === "Fixed") {
      return `$${coupon.amount} OFF`;
    }
    return "Discount";
  };

  // Get discount value for calculation
  const getDiscountValue = (coupon) => {
    if (coupon.type === "Percentage") {
      return (grandTotal * coupon.percentage) / 100;
    } else if (coupon.type === "Fixed") {
      return coupon.amount;
    }
    return 0;
  };

  const getAllCoupons = async () => {
    try {
      setLoading(true);
      const response = await callMiddleWare({
        method: "PATCH",
        endpoint: "/products/getCoupons",
        data: { page: 1, pageSize: 100 },
      });
      setCoupons(response?.results?.coupons || []);
    } catch (error) {
      console.log("Error fetching coupons:", error?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyCoupon = async (coupon) => {
    try {
      // Frontend validation
      if (!isCouponValid(coupon)) {
        alert("This coupon is expired or invalid.");
        return;
      }

      if (!meetsMinimumOrder(coupon)) {
        alert(`Minimum order amount of $${coupon.minOrder} required for this coupon.`);
        return;
      }

      setApplyingCoupon(coupon._id);
      
      // Backend validation
      const validationResponse = await callMiddleWare({
        method: 'POST',
        endpoint: 'products/checkValidCoupon',
        data: {
          name: coupon.name,
          // cartId: cartState?.carts?._id,
          amount: grandTotal
        }
      });
dispatch(getCart())
      if (validationResponse?.success) {
        // Apply coupon to cart
       setAppliedCoupon(coupon._id);
          setCoupleApplicable(coupon._id);
          console.log("Coupon applied successfully:", coupon.name);
          
      }
    } catch (error) {
      console.error("Error applying coupon:", error);
      alert("Error applying coupon. Please try again.");
    } finally {
      setApplyingCoupon(null);
    }
  };

  const handleRemoveCoupon = async () => {
    try {
      const response = await callMiddleWare({
        method: 'POST',
        endpoint: 'products/removeCoupon',
        data: {
          cartId: cartState?.carts?._id
        }
      });

      if (response?.success) {
        setAppliedCoupon(null);
        setCoupleApplicable(null);
        console.log("Coupon removed successfully");
      }
    } catch (error) {
      console.error("Error removing coupon:", error);
      alert("Error removing coupon. Please try again.");
    }
  };

  const handleToggleCoupon = async (coupon) => {
    if (appliedCoupon === coupon._id) {
      await handleRemoveCoupon();
    } else {
      await handleApplyCoupon(coupon);
    }
  };

  useEffect(() => {
    getAllCoupons();
  }, []);

  useEffect(() => {
    if (cartState?.carts?.appliedCoupon) {
      setAppliedCoupon(cartState.carts.appliedCoupon._id);
      setCoupleApplicable(cartState.carts.appliedCoupon._id);
    }
  }, [cartState?.carts?.appliedCoupon]);

  return (
    <>
      <div className="col-lg-5">
        <div className="samedesignborder mb-3">
          <div className="row">
            <div className="col-md-12 mb-3 d-flex align-items-center justify-content-between">
              <div className="couponhead">Select Coupons</div>
              <a
                className="allcoupon"
                data-bs-toggle="modal"
                data-bs-target="#coupon"
                href="#"
              >
                All Coupons <img src="assets/img/couponarrow.png" alt="" />
              </a>
            </div>
            <div className="col-md-12">
              {/* Applied Coupon Summary */}
              {appliedCoupon && (
                <div className="applied-coupon-info mb-3 p-3 bg-light rounded">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <strong>Applied Coupon: </strong>
                      {coupons.find(c => c._id === appliedCoupon)?.name}
                      <br />
                      <small className="text-success">
                        {getDiscountDisplay(coupons.find(c => c._id === appliedCoupon))}
                      </small>
                    </div>
                    <button 
                      className="btn btn-sm btn-outline-danger"
                      onClick={handleRemoveCoupon}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )}
              
              <a className="couponbtns row align-items-center" href="#">
                <div className="col d-flex align-items-center">
                  <img src="assets/img/coupon.png" alt="" />
                  <span>Apply Coupons</span>
                </div>
                <div className="col-auto">
                  <img src="assets/img/arroww.png" alt="" />
                </div>
              </a>
            </div>
          </div>
        </div>

        <div className="samedesignborder mb-3">
          <div className="ordersummary">
            <div className="couponhead mb-3">Price Details</div>
            <div className="ordersummryinner">
              <div className="ordersummrytxt">
                <strong>Subtotal</strong>
                <span>{formatPrice(subtotal)} $ </span>
              </div>
              <div className="ordersummrytxt">
                <strong>Discounts</strong>
                <span>-{formatPrice(discounts)} $</span>
              </div>
              <div className="ordersummrytxt">
                <strong>Tax</strong>
                <span>{formatPrice(tax)} $</span>
              </div>
            </div>
            <div className="ordersummrytotal">
              <strong>Grand Total</strong>
              <strong>${formatPrice(grandTotal)}</strong>
            </div>
          </div>
        </div>

        {screenState === "Cart" && (
          <div className="mt-4">
            <a
              className="authbtns2 w-100"
              onClick={() => dispatch(setScreenState("Address"))}
            >
              Continue to Checkout
            </a>
          </div>
        )}

        {selectedAddress && (
          <div className="mt-4">
            <a
              className="authbtns2 w-100"
              onClick={() => makeDefaultAddress(selectedAddress._id)}
            >
              Continue to Checkout
            </a>
          </div>
        )}
      </div>

      {/* Coupons Modal */}
      <div
        className="modal fade addtocartmodal allcoupons"
        id="coupon"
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
              <div className="row">
                <div className="col-md-12 mb-4">
                  <div className="modalhead text-center">
                    <h2>Available Coupons</h2>
                    <p>Apply coupons to get discounts on your order</p>
                  </div>
                </div>
                <div className="col-md-12 mb-3">
                  <div className="row">
                    {loading ? (
                      // Skeleton loader
                      [...Array(4)].map((_, idx) => (
                        <div className="col-md-6 mb-3" key={idx}>
                          <div className="mycouponmain p-3 skeleton">
                            <div className="skeleton-box mb-2" style={{ height: "20px", width: "70%" }}></div>
                            <div className="skeleton-box" style={{ height: "14px", width: "100%" }}></div>
                          </div>
                        </div>
                      ))
                    ) : coupons.length > 0 ? (
                      coupons.map((coupon) => {
                        const isValid = isCouponValid(coupon);
                        const meetsMinOrder = meetsMinimumOrder(coupon);
                        const canApply = isValid && meetsMinOrder;

                        return (
                          <div className="col-md-6 mb-3" key={coupon._id}>
                            <div
                              className={`mycouponmain ${appliedCoupon === coupon._id ? "applied" : ""} ${!canApply ? "expired" : ""}`}
                            >
                              <div className="row border-bottom mb-2 pb-3 align-items-center mx-0">
                                <div className="col-auto ps-0">
                                  <div className="Couponsicon">
                                    <img src="assets/img/profileicon3.png" alt="" />
                                  </div>
                                </div>
                                <div className="col ps-0">
                                  <div className="coupontitle">{coupon.name}</div>
                                  <div className="coupon-code">
                                    <small className="text-muted">Code: <strong>{coupon.name}</strong></small>
                                  </div>
                                  <div className="discount-badge">
                                    <span className="badge bg-success">
                                      {getDiscountDisplay(coupon)}
                                    </span>
                                  </div>
                                </div>
                                <div className="col-md-auto mt-md-0 mt-3 pe-md-0">
                                  <button
                                    className={`couponapplybtn ${applyingCoupon === coupon._id ? 'loading' : ''}`}
                                    disabled={applyingCoupon === coupon._id || !canApply || appliedCoupon === coupon._id}
                                    onClick={() => handleToggleCoupon(coupon)}
                                  >
                                    {applyingCoupon === coupon._id ? (
                                      "Applying..."
                                    ) : appliedCoupon === coupon._id ? (
                                      "Applied ✓"
                                    ) : !canApply ? (
                                      "Cannot Apply"
                                    ) : (
                                      "Apply"
                                    )}
                                  </button>
                                </div>
                              </div>
                              
                              <div className="Couponsdetails">
                                <div className="mb-2">{coupon.description_en}</div>
                                
                                <div className="coupon-details">
                                  <div className="detail-item">
                                    <small>
                                      <strong>Min. Order:</strong> ${coupon.minOrder}
                                      {!meetsMinOrder && (
                                        <span className="text-danger"> (Not met)</span>
                                      )}
                                    </small>
                                  </div>
                                  
                                  <div className="detail-item">
                                    <small>
                                      <strong>Valid:</strong> {formatDate(coupon.valid_from)} to {formatDate(coupon.valid_till)}
                                      {!isValid && (
                                        <span className="text-danger"> (Expired)</span>
                                      )}
                                    </small>
                                  </div>
                                  
                                  <div className="detail-item">
                                    <small>
                                      <strong>Usage:</strong> {coupon.used}/{coupon.limit} used
                                    </small>
                                  </div>
                                  
                                  {canApply && (
                                    <div className="detail-item">
                                      <small className="text-success">
                                        <strong>You save:</strong> ${getDiscountValue(coupon).toFixed(2)}
                                      </small>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="col-12">
                        <p className="text-center">No Coupons Available</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced CSS */}
      <style>
        {`
          .skeleton {
            background: #f2f2f2;
            border-radius: 8px;
            animation: pulse 1.5s infinite;
          }
          .skeleton-box {
            background: #e0e0e0;
            border-radius: 4px;
          }
          @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.4; }
            100% { opacity: 1; }
          }
          .mycouponmain {
            border: 1px solid #ddd;
            border-radius: 8px;
            padding: 15px;
            margin-bottom: 15px;
            transition: all 0.3s ease;
          }
          .mycouponmain.applied {
            border: 2px solid #28a745;
            background-color: #f8fff9;
          }
          .mycouponmain.expired {
            border: 1px solid #ccc;
            background-color: #f8f9fa;
            opacity: 0.7;
          }
          .couponapplybtn {
            background: #007bff;
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
          }
          .couponapplybtn:disabled {
            background: #6c757d;
            cursor: not-allowed;
          }
          .couponapplybtn.loading {
            background: #17a2b8;
          }
          .applied-coupon-info {
            border-left: 4px solid #28a745;
          }
          .discount-badge {
            margin-top: 5px;
          }
          .coupon-details {
            margin-top: 10px;
            padding-top: 10px;
            border-top: 1px solid #eee;
          }
          .detail-item {
            margin-bottom: 3px;
          }
          .coupon-code {
            margin: 2px 0;
          }
        `}
      </style>
    </>
  );
};

export default Coupons;