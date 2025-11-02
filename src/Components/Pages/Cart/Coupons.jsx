import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { t } from "i18next";
import {
  setAppliedCoupon,
  setScreenState,
} from "../../app/serviceSlices/commonSlice";
import { callMiddleWare } from "../../httpServices/webHttpServices";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

const Coupons = ({ selectedAddress, makeDefaultAddress, setCoupleApplicable }) => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyingCoupon, setApplyingCoupon] = useState(null);

  const dispatch = useDispatch();
  const { cartState, screenState, couponApplication, couponDefault } = useSelector((state) => ({
    cartState: state?.commonSlice?.cartState,
    couponDefault: state?.commonSlice?.cartState?.coupon,
    screenState: state?.commonSlice?.screenState || "Cart",
    couponApplication: state?.commonSlice?.appliedCoupon,
  }));
  
  console.log("Default Coupon:", couponDefault);
  
  const cartProducts = Array.isArray(cartState?.carts?.products) ? cartState?.carts?.products : [];
  // Cart values
  const subtotal = cartState?.carts?.price;
  const discounts = cartState?.carts?.discountPrice;
  const tax = cartState?.carts?.taxPrice;
  
  console.log(cartState);

  // Helpers
  const formatPrice = (n) => (Number(n) ? Number(n).toFixed(2) : "0.00");

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const isCouponValid = (coupon) => {
    if (!coupon) return false;
    const now = new Date();
    const validFrom = new Date(coupon.valid_from);
    const validTill = new Date(coupon.valid_till);
    return now >= validFrom && now <= validTill && coupon.status === true;
  };

  const meetsMinimumOrder = (coupon) => {
    if (!coupon) return false;
    return subtotal >= coupon.minOrder;
  };

  const getDiscountDisplay = (coupon) => {
    if (!coupon) return "";
    if (coupon.type === "Percentage") return `${coupon.percentage}% OFF`;
    if (coupon.type === "Fixed") return `$${coupon.amount} OFF`;
    return "Discount";
  };

  function getDiscountValue(coupon) {
    if (!coupon) return 0;
    if (coupon.type === "Percentage") {
      return ((subtotal - discounts) * coupon.percentage) / 100;
    }
    if (coupon.type === "Fixed") {
      return coupon.amount;
    }
    return 0;
  }

  // Derived values
  const couponDiscount = couponApplication
    ? getDiscountValue(couponApplication)
    : 0;
  const grandTotal = subtotal - discounts - couponDiscount + tax;

  // API calls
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

  // Function to validate and apply coupon
  const validateAndApplyCoupon = async (coupon) => {
    try {
      if (!isCouponValid(coupon)) {
        console.log("Coupon is invalid or expired");
        return false;
      }
      if (!meetsMinimumOrder(coupon)) {
        console.log(`Minimum order of $${coupon.minOrder} required.`);
        return false;
      }

      const validationResponse = await callMiddleWare({
        method: "POST",
        endpoint: "products/checkValidCoupon",
        data: {
          name: coupon.name,
          amount: subtotal - discounts + tax,
        },
      });
      
      console.log("Validation Response:", validationResponse);
      
      if (!validationResponse?.error) {
        dispatch(setAppliedCoupon(coupon));
        setCoupleApplicable(validationResponse || null);
        toast.success("Coupon applied");
        console.log("Coupon applied:", coupon.name);
        return true;
      } else {
        toast.error("Invalid Coupon");
        return false;
      }
    } catch (error) {
      console.error("Error applying coupon:", error);
      return false;
    }
  };

  const handleApplyCoupon = async (coupon) => {
    try {
      setApplyingCoupon(coupon._id);
      await validateAndApplyCoupon(coupon);
      document.getElementById('cllose').click()

    } finally {
      setApplyingCoupon(null);
    }
  };

  const handleRemoveCoupon = async () => {
    try {
      dispatch(setAppliedCoupon(null));
      setCoupleApplicable(null);
      console.log("Coupon removed successfully");
      toast.success("Coupon removed");
    } catch (error) {
      console.error("Error removing coupon:", error);
    }
  };

  const handleToggleCoupon = async (coupon) => {
    if (couponApplication?._id === coupon._id) {
      await handleRemoveCoupon();
    } else {
      await handleApplyCoupon(coupon);
    }
  };

  // Function to apply default coupon
  const applyDefaultCoupon = async () => {
    if (couponDefault && couponDefault._id && !couponApplication) {
      console.log("Applying default coupon:", couponDefault);
      const success = await validateAndApplyCoupon(couponDefault);
      if (success) {
        console.log("Default coupon applied successfully");
      } else {
        console.log("Failed to apply default coupon");
      }
    }
  };

  // lifecycle
  useEffect(() => {
    getAllCoupons();
  }, []);

  // Apply default coupon when component mounts or couponDefault changes
  useEffect(() => {
    if (couponDefault && couponDefault._id) {
      applyDefaultCoupon();
    }
  }, [couponDefault]);

  return (
    <>
      <div className="col-lg-5">
        <div className="samedesignborder mb-3">
          <div className="row">
            <div className="col-md-12 mb-3 d-flex align-items-center justify-content-between">
              <div className="couponhead">{t('Select Coupons')}</div>
              <a
                className="allcoupon"
                data-bs-toggle="modal"
                data-bs-target="#coupon"
                href="#"
              >
                {t('All Coupons')} <img src="assets/img/couponarrow.png" alt="" />
              </a>
            </div>
            <div className="col-md-12">
              {couponApplication && (
                <div className="applied-coupon-info mb-3 p-3 bg-light rounded">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <strong>{t('Applied Coupon')}: </strong>
                      {couponApplication?.name}
                      {couponDefault?._id === couponApplication?._id && (
                        <span className="badge bg-info ms-2">Default</span>
                      )}
                      <br />
                      <small className="text-success">
                        {getDiscountDisplay(couponApplication)}
                      </small>
                    </div>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={handleRemoveCoupon}
                    >
                      {t('Remove')}
                    </button>
                  </div>
                </div>
              )}
              <a className="couponbtns row align-items-center" href="#" data-bs-toggle="modal"
                data-bs-target="#coupon">
                <div className="col d-flex align-items-center">
                  <img src="assets/img/coupon.png" alt="" />
                  <span>{t('Apply Coupons')}</span>
                </div>
                <div className="col-auto">
                  <img src="assets/img/arroww.png" alt="" />
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* Price Details */}
        {
          screenState == "Cart" ? (
            ""
          ) : (
            <div className="col-md-12 mb-3">
              {/* Render cart items from cartState */}
              {cartProducts.length === 0 ? (
                <div className="cartproductbox">
                  <div className="row">
                    <div className="col-12">
                      <div className="text-center py-4">{t('Your cart is empty.')}</div>
                    </div>
                  </div>
                </div>
              ) : (
                cartProducts.map((item) => {
                  console.log(item)
                  const pid = item?.productId || {};
                  const productId = item?.productId?._id || "";
                  const vid = item?.variantId || {};
                  const img =
                    vid?.images?.[0]?.url ||
                    pid?.images?.[0]?.url ||
                    "assets/img/cartproduct.png";
                  const name = pid?.name_en || pid?.name_ar || "Product";
                  const sku = pid?.productId || pid?._id || "";
                  const price = Number(vid?.price ?? pid?.price ?? 0);
                  const qty = Number(item?.quantity ?? vid?.quantity ?? 1);
                  const key = `${pid?._id ?? pid?.productId}-${vid?._id ?? Math.random()}`;

                  return (
                    <div className="cartproductbox mt-3" key={key}>
                      <div className="row">
                        <div className="col-auto mb-md-0 mb-3">
                          <div className="cartproductimg">
                            <img src={img} alt={name} />
                          </div>
                        </div>

                        <div className="col mb-md-0 mb-3">
                          <div className="cartproductcontent">
                            <Link to={`/Product/${productId}`} className="cartproduct mb-1" href="javascript:;">{name}</Link>
                            <span>{sku}</span>
                            <div className="pricecart mb-1">
                              $ {formatPrice(price)} {vid?.discountPrice ? <del>$ {formatPrice(vid.discountPrice)}</del> : null}
                            </div>
                            <div className="deliverytime mb-1">
                              <img src="assets/img/cartvan.png" alt="delivery" /> 18-25 {t('days delivery')}
                            </div>

                            <div className="row mt-2">
                              {
                                vid?.combination?.find(c => c.attributeId?.name_en === 'Size')?.valueId?.name_en && (
                                  <div className="col-md-auto col-6 mt-md-0 mt-2 pe-0">
                                    <div className="cartselect">
                                      <div className="simpleBox" aria-label="Default select example" defaultValue={vid?.combination?.find(c => c.attributeId?.name_en === 'Size')?.valueId?.name_en || ''} disabled>
                                        {t('Size')} : {vid?.combination?.find(c => c.attributeId?.name_en === 'Size')?.valueId?.name_en || 'Size: -'}
                                      </div>
                                    </div>
                                  </div>
                                )
                              }

                              <div className="col-md-auto col-6 mt-md-0 mt-2 pe-md-0">
                                <div className="cartselect">
                                  <div className="simpleBox" aria-label="Default select example" disabled>
                                    {t('Quantity')} : {String(qty)}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )
        }

        {
          screenState == "Payment" ? (
            null
          ) : (
            <div className="samedesignborder mb-3">
              <div className="ordersummary">
                <div className="couponhead mb-3">Price Details</div>
                <div className="ordersummryinner">
                  <div className="ordersummrytxt">
                    <strong>Subtotal</strong>
                    <span>{formatPrice(subtotal)} $</span>
                  </div>
                  {
                    discounts > 0 && (
                      <div className="ordersummrytxt">
                        <strong>Discounts</strong>
                        <span>-{formatPrice(discounts)} $</span>
                      </div>
                    )
                  }
                  {couponDiscount > 0 && (
                    <div className="ordersummrytxt">
                      <strong>Coupon Discount</strong>
                      <span>-{formatPrice(couponDiscount)} $</span>
                    </div>
                  )}
                </div>
                <div className="ordersummrytotal">
                  <strong>Grand Total</strong>
                  <strong>${formatPrice(grandTotal)}</strong>
                </div>
              </div>
            </div>
          )
        }

        {/* Checkout CTA */}
        {screenState === "Cart" && (
          <div className="mt-4">
            <a
              className="authbtns2 w-100"
              onClick={() => {
                dispatch(setScreenState("Address"))
                window.scrollTo(0, 0);
              }}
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
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-body position-relative">
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                id="cllose"
                aria-label="Close"
              />
              <div className="row">
                <div className="col-md-12 mb-4">
                  <div className="modalhead text-center">
                    <h2>Available Coupons</h2>
                  </div>
                </div>
                <div className="col-md-12 mb-3">
                  <div className="row">
                    {loading ? (
                      [...Array(4)].map((_, idx) => (
                        <div className="col-md-6 mb-3" key={idx}>
                          <div className="mycouponmain p-3 skeleton">
                            <div
                              className="skeleton-box mb-2"
                              style={{ height: "20px", width: "70%" }}
                            ></div>
                            <div
                              className="skeleton-box"
                              style={{ height: "14px", width: "100%" }}
                            ></div>
                          </div>
                        </div>
                      ))
                    ) : coupons.length > 0 ? (
                      coupons.map((coupon) => {
                        const isValid = isCouponValid(coupon);
                        const meetsMinOrder = meetsMinimumOrder(coupon);
                        const canApply = isValid && meetsMinOrder;
                        const isDefaultCoupon = couponDefault?._id === coupon._id;

                        return (
                          <div className="col-md-6 mb-3" key={coupon._id}>
                            <div
                              className={`mycouponmain ${couponApplication?._id === coupon._id
                                ? "applied"
                                : ""
                                } ${!canApply ? "expired" : ""}`}
                            >
                              <div className="row border-bottom mb-2 pb-3 align-items-center mx-0">
                                <div className="col-auto ps-0">
                                  <div className="Couponsicon">
                                    <img
                                      src="assets/img/profileicon3.png"
                                      alt=""
                                    />
                                  </div>
                                </div>
                                <div className="col ps-0">
                                  <div className="coupontitle">
                                    {coupon.name}
                                    {isDefaultCoupon && (
                                      <span className="badge bg-info ms-2">Default</span>
                                    )}
                                  </div>
                                  <div className="coupon-code">
                                    <small className="text-muted">
                                      Code: <strong>{coupon.name}</strong>
                                    </small>
                                  </div>
                                  <div className="discount-badge">
                                    <span className="badge bg-success">
                                      {getDiscountDisplay(coupon)}
                                    </span>
                                  </div>
                                </div>
                                <div className="col-md-auto mt-md-0 mt-3 pe-md-0">
                                  <button
                                    className={`couponapplybtn ${applyingCoupon === coupon._id
                                      ? "loading"
                                      : ""
                                      }`}
                                    disabled={
                                      applyingCoupon === coupon._id ||
                                      !canApply ||
                                      couponApplication?._id === coupon._id
                                    }
                                    onClick={() => handleToggleCoupon(coupon)}
                                  >
                                    {applyingCoupon === coupon._id
                                      ? "Applying..."
                                      : couponApplication?._id === coupon._id
                                        ? "Applied ✓"
                                        : !canApply
                                          ? "Cannot Apply"
                                          : "Apply"}
                                  </button>
                                </div>
                              </div>

                              <div className="Couponsdetails">
                                <div className="mb-2">
                                  {coupon.description_en}
                                </div>
                                <div className="coupon-details">
                                  <div className="detail-item">
                                    <small>
                                      <strong>Min. Order:</strong> $
                                      {coupon.minOrder}
                                      {!meetsMinOrder && (
                                        <span className="text-danger">
                                          {" "}
                                          (Not met)
                                        </span>
                                      )}
                                    </small>
                                  </div>
                                  <div className="detail-item">
                                    <small>
                                      <strong>Valid:</strong>{" "}
                                      {formatDate(coupon.valid_from)} to{" "}
                                      {formatDate(coupon.valid_till)}
                                      {!isValid && (
                                        <span className="text-danger">
                                          {" "}
                                          (Expired)
                                        </span>
                                      )}
                                    </small>
                                  </div>
                                  <div className="detail-item">
                                    <small>
                                      <strong>Usage:</strong> {coupon.used}/
                                      {coupon.limit}
                                    </small>
                                  </div>
                                  {canApply && (
                                    <div className="detail-item">
                                      <small className="text-success">
                                        <strong>You save:</strong> $
                                        {getDiscountValue(coupon).toFixed(2)}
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
            background: #7dc98bff;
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