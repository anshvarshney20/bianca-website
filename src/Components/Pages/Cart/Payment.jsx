import React, { useState, useCallback, useEffect } from "react";
import Coupons from "./Coupons";
import { useDispatch, useSelector } from "react-redux";
import { setScreenState } from "../../app/serviceSlices/commonSlice";
import { useNavigate } from "react-router-dom";
import { callMiddleWare } from "../../httpServices/webHttpServices";

const Payment = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Selectors
  const addressList = useSelector(
    (state) => state?.commonSlice?.address?.addresses ?? []
  );

  const cartState = useSelector(
    (state) => state?.commonSlice?.cartState?.carts ?? {}
  );

  const isLoading = useSelector((state) => state?.commonSlice?.isLoading);
  const giftCards = useSelector(
    (state) => state?.commonSlice?.giftCards?.gifts
  );

  // Safe default address (fallback to first address)
  const defaultAddress =
    Array.isArray(addressList) && addressList.length > 0
      ? addressList.find((addr) => addr.isDefault) || addressList[0]
      : null;

  console.log("addressList:", addressList);
  console.log("defaultAddress:", defaultAddress);

  const addressId = defaultAddress?._id;

  // State
  const [orderDetails, setOrderDetails] = useState({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("card");
  const [error, setError] = useState("");

  // Memoized cart products
  const getCartProducts = useCallback(() => {
    if (!cartState?.products) return [];
    return cartState.products.map((item) => ({
      productId: item?.productId?._id,
      variantId: item?.variantId?._id,
      vendorId: item?.productId?.userId?._id,
      quantity: item?.quantity ?? 1,
      price: item?.variantId?.price - item?.variantId?.discountPrice ?? 0 ,
      cartId:item?._id,
      discountPrice: item?.variantId?.discountPrice ?? 0,
      discountPercentage: item?.variantId?.discountPercentage ?? 0,
      tax: item?.variantId?.tax ?? 0,
      taxPrice: cartState?.taxPrice ?? 0,
      totalPrice: item?.variantId?.totalPrice ?? 0,
    }));
  }, [cartState]);

  // Validation
  const validateOrder = useCallback(() => {
    if (!addressId) return "Please select a delivery address";
    if (!cartState?.products?.length) return "Your cart is empty";
    if ((cartState?.discountPrice ?? 0) <= 0) return "Invalid order amount";
    return null;
  }, [addressId, cartState]);

  // Payment submit
  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    try {
      setError("");
      setIsProcessing(true);

      const paymentData = {
        amount: (cartState?.price ?? 0) - (cartState?.discountPrice ?? 0),
        products: getCartProducts().map((item) => ({
          name_en: item.productId?.name_en || "Product",
          quantity: item.quantity,
          price: (cartState?.price ?? 0) - (cartState?.discountPrice ?? 0),
        })),
        name: defaultAddress?.name || "Customer",
        email: defaultAddress?.email || "",
        phoneNumber: defaultAddress?.phoneNumber || "",
        countryCode: defaultAddress?.countryCode || "",
        address: {
          name: defaultAddress?.name || "Customer",
          email: defaultAddress?.email || "",
          phoneNumber: defaultAddress?.phoneNumber || "",
          countryCode: defaultAddress?.countryCode || "",
          address:
            `${defaultAddress?.address}, ${defaultAddress?.city}, ${defaultAddress?.zipCode}` || "",
        },
        type: "web",
      };

      const response = await callMiddleWare({
        method: "POST",
        endpoint: "payment/payment",
        data: paymentData,
      });

      if (!response?.error) {
        console.log("Payment successful:", response.data);
        const paymentLink = response?.results?.checkout?.Data?.InvoiceURL;

        const payload = {
          products: getCartProducts(),
          giftCardId: "",
          addressId: addressId,
          address: paymentData.address,
          amount: cartState?.price ?? 0,
          paidAmount: cartState?.discountPrice ?? 0,
          discount: (cartState?.price ?? 0) - (cartState?.discountPrice ?? 0),
          paymentMethod: selectedPaymentMethod,
          invoiceId:response?.results?.checkout?.Data?.InvoiceId
        };
        console.log(response?.results?.checkout?.Data?.InvoiceId)
        localStorage.setItem("paymentData", JSON.stringify(payload));

        if (paymentLink) {
          window.open(paymentLink, "_self");
        }
      } else {
        throw new Error(response?.data?.message || "Payment processing failed");
      }
    } catch (err) {
      console.error("Payment failed:", err);
      setError(err?.message || "Payment processing failed. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Address Section
  const renderAddressSection = () => (
    <div className="samedesignborder mb-3 adreestselected">
      {defaultAddress ? (
        <div className="row align-items-center">
          <div className="col">
            <div className="deliverto">
              Deliver to: <span>{defaultAddress?.name}</span>
            </div>
            <div className="delivertoaddress">
              {defaultAddress?.address}, {defaultAddress?.city},{" "}
              {defaultAddress?.zipCode}
            </div>
          </div>
          <div className="col-md-auto mt-md-0 mt-3">
            <button
              className="authbtns2"
              onClick={() => dispatch(setScreenState("Address"))}
              disabled={isProcessing}
            >
              Change Address
            </button>
          </div>
        </div>
      ) : (
        <div className="p-3 text-center">
          <p>No delivery address selected</p>
          <button
            className="authbtns2"
            onClick={() => dispatch(setScreenState("Address"))}
          >
            Add Address
          </button>
        </div>
      )}
    </div>
  );

  // Error Display
  const renderError = () =>
    error && (
      <div className="alert alert-danger" role="alert">
        {error}
      </div>
    );

  return (
    <div className="cartpage py-md-5 py-4">
      <div className="cart-container">
        <div className="row">
          <div className="col-md-7">
            {renderAddressSection()}
            {renderError()}

            <div className="samedesignborder mb-3">
              <div className="loginform p-0">
                <h2>Make Payment</h2>
                <div className="payemntstabs">
                  <div className="tab-content mt-3" id="nav-tabContent">
                    <div>
                      <div className="samedesignborder">
                        <form
                          className="authform row w-100"
                          onSubmit={handlePaymentSubmit}
                        >
                          <div className="col-12 mb-3">
                            <div className="order-summary">
                              <h6>Order Summary</h6>
                              <div className="d-flex justify-content-between">
                                <span>Items Total:</span>
                                <span>${cartState?.price?.toFixed(2)}</span>
                              </div>
                              <div className="d-flex justify-content-between">
                                <span>Discount:</span>
                                <span className="text-success">
                                  ${(cartState?.discountPrice ?? 0).toFixed(2)}
                                </span>
                              </div>
                              <hr />
                              <div className="d-flex justify-content-between fw-bold">
                                <span>Total Amount:</span>
                                <span>
                                  $
                                  {(
                                    (cartState?.price ?? 0) -
                                    (cartState?.discountPrice ?? 0)
                                  ).toFixed(2)}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="col-md-12 form-group mb-3">
                            <button
                              type="submit"
                              className="authbtns2 w-100"
                              disabled={
                                isProcessing ||
                                !defaultAddress ||
                                !cartState?.products?.length
                              }
                            >
                              {isProcessing ? (
                                <>
                                  <span
                                    className="spinner-border spinner-border-sm me-2"
                                    role="status"
                                    aria-hidden="true"
                                  ></span>
                                  Processing...
                                </>
                              ) : (
                                `Proceed To Pay ${(
                                  (cartState?.price ?? 0) -
                                  (cartState?.discountPrice ?? 0)
                                ).toFixed(2)}`
                              )}
                            </button>
                          </div>

                          {(!defaultAddress || !cartState?.products?.length) && (
                            <div className="col-12">
                              <small className="text-muted">
                                {!defaultAddress &&
                                  "Please select a delivery address. "}
                                {!cartState?.products?.length &&
                                  "Your cart is empty."}
                              </small>
                            </div>
                          )}
                        </form>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Coupons */}
          <Coupons />
        </div>
      </div>
    </div>
  );
};

export default Payment;
