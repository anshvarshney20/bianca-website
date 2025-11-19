import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { t } from "i18next";
import {
  setAppliedCoupon,
  setScreenState,
  setWalletUsed,
} from "../../app/serviceSlices/commonSlice";
import { callMiddleWare } from "../../httpServices/webHttpServices";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

const Coupons = ({ selectedAddress, makeDefaultAddress, setCoupleApplicable }) => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyingCoupon, setApplyingCoupon] = useState(null);
  const [useWallet, setUseWallet] = useState(false);
  const [walletAmountToUse, setWalletAmountToUse] = useState(0);

  const dispatch = useDispatch();
  const { cartState, screenState, couponApplication, couponDefault, wallet, walletUsed } = useSelector((state) => ({
    cartState: state?.commonSlice?.cartState,
    couponDefault: state?.commonSlice?.cartState?.coupon,
    screenState: state?.commonSlice?.screenState || "Cart",
    couponApplication: state?.commonSlice?.appliedCoupon,
    wallet: state?.commonSlice?.profile?.wallet,
    walletUsed: state?.commonSlice?.walletUsed
  }));

  const cartProducts = Array.isArray(cartState?.carts?.products) ? cartState?.carts?.products : [];
  // Cart values
  const subtotal = cartState?.carts?.price || 0;
  const discounts = cartState?.carts?.discountPrice || 0;
  const tax = cartState?.carts?.taxPrice || 0;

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

  // Wallet functions
  const getMaxWalletAmount = () => {
    const walletBalance = wallet?.amount || 0;
    const totalBeforeWallet = subtotal - discounts - couponDiscount + tax;
    return Math.min(walletBalance, totalBeforeWallet);
  };

  const handleWalletToggle = (checked) => {
    setUseWallet(checked);
    if (checked) {
      const maxAmount = getMaxWalletAmount();
      setWalletAmountToUse(maxAmount);
      dispatch(setWalletUsed(maxAmount));
    } else {
      setWalletAmountToUse(0);
      dispatch(setWalletUsed(0));
    }
  };

  const handleWalletAmountChange = (amount) => {
    const maxAmount = getMaxWalletAmount();
    const finalAmount = Math.min(Math.max(0, amount), maxAmount);
    setWalletAmountToUse(finalAmount);
    dispatch(setWalletUsed(finalAmount));
  };

  // FIXED: Correct grand total calculation
  const couponDiscount = couponApplication
    ? getDiscountValue(couponApplication)
    : 0;

  const walletDiscount = useWallet ? walletAmountToUse : 0;

  // Calculate grand total properly
  const calculateGrandTotal = () => {
    let total = subtotal;

    // Apply product discounts
    if (discounts > 0) {
      total -= discounts;
    }

    // Apply coupon discount
    if (couponDiscount > 0) {
      total -= couponDiscount;
    }

    // Add tax
    if (tax > 0) {
      total += tax;
    }

    // Apply wallet discount (this should be the last step)
    if (walletDiscount > 0) {
      total -= walletDiscount;
    }

    // Ensure total doesn't go below 0
    return Math.max(0, total);
  };

  const grandTotal = calculateGrandTotal();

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

  // Reset wallet usage when cart changes
  useEffect(() => {
    if (useWallet) {
      const maxAmount = getMaxWalletAmount();
      if (maxAmount < walletAmountToUse) {
        setWalletAmountToUse(maxAmount);
        dispatch(setWalletUsed(maxAmount));
      }
    }
  }, [subtotal, discounts, couponDiscount, tax]);

  // Sync walletUsed with local state
  useEffect(() => {
    if (walletUsed !== walletAmountToUse) {
      setWalletAmountToUse(walletUsed || 0);
      setUseWallet(!!walletUsed && walletUsed > 0);
    }
  }, [walletUsed]);

  // lifecycle
  useEffect(() => {
    getAllCoupons();
  }, []);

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
              <a className="couponbtns row align-items-center" href="#" data-bs-toggle="modal" data-bs-target="#coupon">
                <div className="col d-flex align-items-center">
                  <img src="assets/img/coupon.png" alt="" />
                  <span>{t('Apply Coupons')}</span>
                </div>
                <div className="col-auto">
                  <img src="assets/img/arroww.png" alt="" />
                </div>
              </a>

              {/* Wallet Balance Section */}
              {wallet?.amount > 0 && (
                <div className="wallet-box mt-3">
                  <div className="wallet-balance d-flex justify-content-between align-items-center p-3 bg-light rounded">
                    <div className="d-flex align-items-center flex-grow-1">
                      <input
                        type="checkbox"
                        className="form-check-input me-3"
                        checked={useWallet}
                        onChange={(e) => handleWalletToggle(e.target.checked)}
                        style={{ transform: 'scale(1.2)' }}
                      />
                      <div className="flex-grow-1">
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <label className="wallet-use fw-bold mb-1" style={{ cursor: 'pointer' }}>
                              Use Your Wallet Balance
                            </label>
                            <div className="text-muted small">
                              Available: ${formatPrice(wallet?.amount)}
                            </div>
                          </div>
                          <div className="text-end">
                            <span className="wallet-amount fw-bold text-success">
                              ${formatPrice(walletAmountToUse)}
                            </span>
                          </div>
                        </div>

                        {/* {useWallet && (
                            <div className="mt-2">
                              <div className="d-flex align-items-center">
                                <span className="me-2 small">Amount to use:</span>
                                <input
                                  type="number"
                                  className="form-control form-control-sm"
                                  style={{ width: '120px' }}
                                  min="0"
                                  max={getMaxWalletAmount()}
                                  step="0.01"
                                  value={walletAmountToUse}
                                  onChange={(e) => handleWalletAmountChange(parseFloat(e.target.value) || 0)}
                                />
                                <button 
                                  className="btn btn-sm btn-outline-secondary ms-2"
                                  onClick={() => handleWalletAmountChange(getMaxWalletAmount())}
                                >
                                  Max
                                </button>
                              </div>
                              <small className="text-muted">
                                Maximum: ${formatPrice(getMaxWalletAmount())}
                              </small>
                            </div>
                          )} */}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Rest of your component remains the same... */}
        {
          screenState == "Cart" ? (
            ""
          ) : (
            <div className="col-md-12 mb-3">
              {/* Cart items rendering... */}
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

                  {walletDiscount > 0 && (
                    <div className="ordersummrytxt text-success">
                      <strong>Wallet Balance Used</strong>
                      <span>-{formatPrice(walletDiscount)} $</span>
                    </div>
                  )}
                </div>
                <div className="ordersummrytotal">
                  <strong>Grand Total</strong>
                  <strong>${formatPrice(grandTotal)}</strong>
                </div>
                {walletDiscount > 0 && (
                  <div className="ordersummrytxt text-success small mt-2">
                    <strong>Remaining Wallet Balance: </strong>
                    <span>${formatPrice((wallet?.amount || 0) - walletDiscount)}</span>
                  </div>
                )}
              </div>
            </div>
          )
        }

        {/* Checkout CTA */}
        {screenState === "Cart" && (
          <div className="mt-4">
            <a
              className="authbtns2 w-100"
              style={{ cursor: 'pointer' }}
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
              style={{ cursor: 'pointer' }}
              className="authbtns2 w-100"
              onClick={() => makeDefaultAddress(selectedAddress._id)}
            >
              Continue to Checkout
            </a>
          </div>
        )}
      </div>

      {/* Coupons Modal - remains the same */}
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
                              className={`mycouponmain h-100 ${couponApplication?._id === coupon._id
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
          .wallet-box .form-control {
            max-width: 120px;
          }
        `}
      </style>
    </>
  );
};

export default Coupons;