import React, { useState, useCallback, useMemo, useEffect } from "react";
import Coupons from "./Coupons";
import { useDispatch, useSelector } from "react-redux";
import { setScreenState, setWalletUsed } from "../../app/serviceSlices/commonSlice";
import { useNavigate } from "react-router-dom";
import { callMiddleWare } from "../../httpServices/webHttpServices";
import toast from "react-hot-toast";
import { persistor } from "../../app/store";
import { t } from "i18next";

const Payment = ({ setCoupleApplicable }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Redux selectors (safe access)
  const cartState = useSelector(
    (state) => state?.commonSlice?.cartState ?? {}
  );
  const addressList = useSelector(
    (state) => state?.commonSlice?.address?.addresses ?? []
  );
  const { isUserLoggedIn } = useSelector((state) => ({
    isUserLoggedIn: state?.commonSlice?.isUserLoggedIn,
  }));
  const couponApplication = useSelector(
    (state) => state?.commonSlice?.appliedCoupon ?? null
  );
  const isLoading = useSelector((state) => state?.commonSlice?.isLoading);
  const giftCards = useSelector((state) => state?.commonSlice?.giftCards?.gifts);
  const wallet = useSelector((state) => state?.commonSlice?.profile?.wallet);
  const walletUsed = useSelector((state) => state?.commonSlice?.walletUsed ?? 0);

  // Local state for wallet
  const [useWallet, setUseWallet] = useState(false);
  const [walletAmountToUse, setWalletAmountToUse] = useState(0);
console.log(walletAmountToUse)
  // Normalize inner cart object (your store used cartState.carts)
  const carts = cartState?.carts ?? {};
  const cartProducts = Array.isArray(carts?.products) ? carts.products : [];

  // Cart numeric values (safe fallback to 0)
  const subtotal = Number(carts?.price ?? 0);
  const discounts = Number(carts?.discountPrice ?? 0);
  const tax = Number(carts?.taxPrice ?? 0);
  // Default address
  const defaultAddress =
    Array.isArray(addressList) && addressList.length > 0
      ? addressList.find((addr) => addr.isDefault) || addressList[0]
      : null;
  const addressId = defaultAddress?._id ?? null;

  // Local state
  const [orderDetails, setOrderDetails] = useState({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("card");
  const [error, setError] = useState("");

  // Helpers
  const formatPrice = (n) => (Number(n) ? Number(n).toFixed(2) : "0.00");

  // Coupon discount computation (same logic as Coupons component)
  function getDiscountValue(coupon) {
    if (!coupon) return 0;
    if (coupon.type === "Percentage") {
      // percent applied to (subtotal - discounts)
      return ((subtotal - discounts) * (coupon.percentage ?? 0)) / 100;
    }
    if (coupon.type === "Fixed") {
      return Number(coupon.amount ?? 0);
    }
    return 0;
  }

  const couponDiscount = couponApplication ? getDiscountValue(couponApplication) : 0;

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

  // Calculate grand total with wallet discount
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
    if (useWallet && walletAmountToUse > 0) {
      total -= walletAmountToUse;
    }
    
    // Ensure total doesn't go below 0
    return Math.max(0, total);
  };

  const grandTotal = calculateGrandTotal();
  const walletDiscount = useWallet ? walletAmountToUse : 0;

  // Memoized cart products mapping for backend
  const getCartProducts = useCallback(() => {
    return cartProducts.map((item) => {
      const productId = item?.productId?._id ?? item?.productId ?? null;
      const variant = item?.variantId ?? {};
      const quantity = Number(item?.quantity ?? 1);

      // price and discount for variant (safe)
      const variantPrice = Number(variant?.price ?? 0);
      const variantDiscountPrice = Number(variant?.discountPrice ?? 0);

      // price after variant discount
      const unitPrice = variantPrice - variantDiscountPrice;

      return {
        productId,
        variantId: variant?._id ?? null,
        vendorId: item?.productId?.userId?._id ?? null,
        quantity,
        // unitPrice - price per single item (after variant discount)
        price: Number(unitPrice ?? 0),
        cartId: item?._id ?? null,
        discountPrice: variantDiscountPrice,
        discountPercentage: variant?.discountPercentage ?? 0,
        tax: variant?.tax ?? 0,
        taxPrice: carts?.taxPrice ?? 0,
        totalPrice: Number((unitPrice * quantity) ?? 0),
        name_en: item?.productId?.name_en ?? item?.productId?.name ?? "Product",
      };
    });
  }, [cartProducts, carts?.taxPrice]);

  // Validation
  const validateOrder = useCallback(() => {
    if (!addressId) return "Please select a delivery address.";
    if (!cartProducts.length) return "Your cart is empty.";
    if (Number(subtotal) <= 0) return "Invalid order amount.";
    return null;
  }, [addressId, cartProducts.length, subtotal]);

  // Sync wallet state on mount
  useEffect(() => {
    if (walletUsed > 0) {
      setUseWallet(true);
      setWalletAmountToUse(walletUsed);
    }
  }, [walletUsed]);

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

  // Payment submit
  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    try {
      setError("");
      setIsProcessing(true);

      const validationError = validateOrder();
      if (validationError) {
        setError(validationError);
        setIsProcessing(false);
        return;
      }

      // Build payment data — use grandTotal (amount payable) & include applied coupon id
      const paymentAmount = Number(grandTotal >= 0 ? grandTotal : 0);

      const paymentData = {
        amount: paymentAmount.toFixed(2),
        products: getCartProducts().map((p) => ({
          name_en: p.name_en || "Product",
          quantity: p.quantity,
          price: (p.price).toFixed(2) * p.quantity, // unit price
        })),
        name: defaultAddress?.name || "Customer",
        email: defaultAddress?.email || "",
        phoneNumber: defaultAddress?.phoneNumber || "",
        discount: couponDiscount || 0,
        // walletDiscount: walletDiscount || 0, // Add wallet discount to payment data
        countryCode: defaultAddress?.countryCode || "",
        address: {
          name: defaultAddress?.name || "Customer",
          email: defaultAddress?.email || "",
          phoneNumber: defaultAddress?.phoneNumber || "",
          city: defaultAddress?.city || "",
          zipCode: defaultAddress?.zipCode || "",
          countryCode: defaultAddress?.countryCode || "",
          address:
            `${defaultAddress?.address ?? ""}${defaultAddress?.city ? ", " + defaultAddress.city : ""}${defaultAddress?.zipCode ? ", " + defaultAddress.zipCode : ""}`,
        },
        type: "web",
        appliedCouponId: couponApplication?._id ?? null,
       
        walletAmount: walletAmountToUse, // Add wallet amount used
      };

      const Newpayload = {
        products: getCartProducts(),
        giftCardId: "", // if you have gift card logic, include it
        addressId: addressId,
        address: paymentData.address,
        amount: subtotal.toFixed(2),
        paidAmount: paymentAmount.toFixed(2),
        discount: discounts.toFixed(2),
        couponDiscount: couponDiscount,
        walletDiscount: walletDiscount, // Add wallet discount
        finalAmount: paymentAmount.toFixed(2),
        paymentMethod: selectedPaymentMethod,
        couponId: couponApplication?._id ?? null,
        useWallet: useWallet, // Add wallet usage flag
        walletAmount: walletAmountToUse, // Add wallet amount used
      };

      console.log("Payment Data:", paymentData);
      console.log("Payment Amount:", paymentAmount);

      if (paymentAmount > 0) {
        const response = await callMiddleWare({
          method: "POST",
          endpoint: "payment/payment",
          data: paymentData,
        });

        if (!response?.error) {
          // Extract payment link & invoice
          const paymentLink = response?.results?.checkout?.Data?.InvoiceURL;
          const invoiceId = response?.results?.checkout?.Data?.InvoiceId;

          // Prepare payload for local storage / order creation
          const payload = {
            products: getCartProducts(),
            giftCardId: "", // if you have gift card logic, include it
            addressId: addressId,
            address: paymentData.address,
            amount: subtotal.toFixed(2),
            paidAmount: paymentAmount.toFixed(2),
            discount: discounts.toFixed(2),
            couponDiscount: couponDiscount,
            walletDiscount: walletDiscount, // Add wallet discount
            finalAmount: paymentAmount.toFixed(2),
            paymentMethod: selectedPaymentMethod,
            couponId: couponApplication?._id ?? null,
            invoiceId,
            useWallet: useWallet, // Add wallet usage flag
            walletAmount: walletAmountToUse, // Add wallet amount used
          };

          localStorage.setItem("paymentData", JSON.stringify(payload));
          console.log("Payload:", payload);

          if (paymentLink) {
            // open in same tab as your original code did
            window.open(paymentLink, "_self");
            return;
          } else {
            // fallback: navigate to a success/checkout page if available
            toast.success("Payment initiated. Redirecting...");
            // navigate("/payment/success"); // enable if you have a route
          }
        }
      } else {
        try {
          setIsProcessing(true);
          localStorage.setItem("paymentData", JSON.stringify(Newpayload));
          navigate('/Payment/Success?type=web')
        } catch (error) {
          console.error("Order creation failed:", error);
        } finally {
          setIsProcessing(false);
        }
      }
    } catch (err) {
      console.error("Payment failed:", err);
      setError(err?.message || "Payment processing failed. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  // UI helpers
  const renderError = () =>
    error ? (
      <div className="alert alert-danger" role="alert">
        {error}
      </div>
    ) : null;

  return (
    <div className="cartpage py-md-5 py-4">
      <div className="cart-container">
        <div className="row">
          <div className="col-md-7">
            <div className="samedesignborder mb-3 adreestselected">
              {defaultAddress ? (
                <div className="row align-items-center">
                  <div className="col">
                    <div className="deliverto">
                      {t('Deliver to')}: <span>{defaultAddress?.name}</span>
                    </div>
                    <div className="delivertoaddress">
                      {defaultAddress?.address}, {defaultAddress?.city}{" "}
                      {defaultAddress?.zipCode}
                    </div>
                  </div>
                  <div className="col-md-auto mt-md-0 mt-3">
                    <button
                      className="authbtns2"
                      onClick={() => dispatch(setScreenState("Address"))}
                      disabled={isProcessing}
                    >
                      {t('Change Address')}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-3 text-center">
                  <p>{t('No delivery address selected')}</p>
                  <button
                    className="authbtns2"
                    onClick={() => dispatch(setScreenState("Address"))}
                  >
                    {t('Add Address')}
                  </button>
                </div>
              )}
            </div>

            {renderError()}

            {/* Wallet Balance Section */}
       

            <div className="samedesignborder mb-3">
              <div className="loginform p-0">
                <h2>{t('Make Payment')}</h2>
                <div className="payemntstabs">
                  <div className="tab-content mt-3" id="nav-tabContent">
                    <div>
                      <>
                        <form
                          className="authform row w-100"
                          onSubmit={handlePaymentSubmit}
                        >
                          <div className="col-12 mb-3">
                            <div className="order-summary">
                              <h6>{t('Order Summary')}</h6>
                              <div className="d-flex justify-content-between">
                                <span>{t('Sub Total')} :</span>
                                <span>${formatPrice(subtotal)}</span>
                              </div>

                              {discounts > 0 && (
                                <div className="d-flex justify-content-between">
                                  <span>{t('Discount')} :</span>
                                  <span className="text-success">
                                    -${formatPrice(discounts)}
                                  </span>
                                </div>
                              )}

                              {couponDiscount > 0 && (
                                <div className="d-flex justify-content-between">
                                  <span>{t('Coupon Discount')} :</span>
                                  <span className="text-success">
                                    -${formatPrice(couponDiscount)}
                                  </span>
                                </div>
                              )}

                              {walletDiscount > 0 && (
                                <div className="d-flex justify-content-between text-success">
                                  <span>{t('Wallet Balance Used')} :</span>
                                  <span>
                                    -${formatPrice(walletDiscount)}
                                  </span>
                                </div>
                              )}

                              <div className="d-flex justify-content-between">
                                <span>Tax :</span>
                                <span>${formatPrice(tax)}</span>
                              </div>

                              <hr />
                              <div className="d-flex justify-content-between fw-bold">
                                <span>{t('Total Amount')}:</span>
                                <span>
                                  ${formatPrice(grandTotal >= 0 ? grandTotal : 0)}
                                </span>
                              </div>

                              {walletDiscount > 0 && (
                                <div className="ordersummrytxt text-success small mt-2">
                                  <strong>Remaining Wallet Balance: </strong>
                                  <span>${formatPrice((wallet?.amount || 0) - walletDiscount)}</span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="col-md-12 form-group mb-3">
                            <button
                              type="submit"
                              className="authbtns2 w-100"
                              disabled={
                                isProcessing ||
                                !defaultAddress ||
                                !cartProducts.length
                              }
                            >
                              {isProcessing ? (
                                <>
                                  <span
                                    className="spinner-border spinner-border-sm me-2"
                                    role="status"
                                    aria-hidden="true"
                                  ></span>
                                  {t('Processing...')}
                                </>
                              ) : (
                                `Proceed To Pay $${formatPrice(
                                  grandTotal >= 0 ? grandTotal : 0
                                )}`
                              )}
                            </button>
                          </div>

                          {(!defaultAddress || !cartProducts.length) && (
                            <div className="col-12">
                              <small className="text-muted">
                                {!defaultAddress && "Please select a delivery address. "}
                                {!cartProducts.length && "Your cart is empty."}
                              </small>
                            </div>
                          )}
                        </form>
                      </>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Coupons */}
          <Coupons setCoupleApplicable={setCoupleApplicable} />
        </div>
      </div>

      {/* Wallet CSS */}
      <style>
        {`
          .wallet-box .form-control {
            max-width: 120px;
          }
          .wallet-balance {
            border: 1px solid #dee2e6;
          }
        `}
      </style>
    </div>
  );
};

export default Payment;