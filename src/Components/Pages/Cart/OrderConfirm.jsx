import React, { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { setScreenState } from '../../app/serviceSlices/commonSlice'
import { useDispatch, useSelector } from 'react-redux'
import { callMiddleWare } from '../../httpServices/webHttpServices'
import PaymentSuccess from './PaymentSuccess'
import toast from 'react-hot-toast'
import { persistor } from '../../app/store'

const OrderConfirm = () => {
  const dispatch = useDispatch();
  const [payment, setPayment] = useState([])

  // Optimized selectors with proper error handling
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

  // Find default address safely
  const defaultAddress = Array.isArray(addressList)
    ? addressList.find((addr) => addr.isDefault)
    : null;

  const addressId = defaultAddress?._id;

  // State management
  const [orderDetails, setOrderDetails] = useState({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("card");
  const [error, setError] = useState("");

  // Memoized cart data preparation
  const getCartProducts = useCallback(() => {
    if (!cartState?.products) return [];

    return cartState.products.map((item) => ({
      productId: item?.productId?._id,
      variantId: item?.variantId?._id,
      vendorId: item?.productId?.userId?._id,
      quantity: item?.quantity ?? 1,
      price: item?.variantId?.price ?? 0,
      discountPrice: item?.variantId?.discountPrice ?? 0,
      discountPercentage: item?.variantId?.discountPercentage ?? 0,
      tax: item?.variantId?.tax ?? 0,
      taxPrice: cartState?.taxPrice ?? 0,
      totalPrice: item?.variantId?.totalPrice ?? 0,
    }));
  }, [cartState]);

  // Validation functions
  const validateOrder = useCallback(() => {
    if (!addressId) {
      return "Please select a delivery address";
    }

    if (!cartState?.products?.length) {
      return "Your cart is empty";
    }

    if (cartState?.discountPrice <= 0) {
      return "Invalid order amount";
    }

    return null;
  }, [addressId, cartState]);
  const paymentDataString = localStorage.getItem('paymentData')
  // Order creation

  const createOrder = async () => {
    try {

      setIsProcessing(true);
      // const payload = {
      //   products: getCartProducts(),
      //   giftCardId: "",
      //   addressId: addressId,
      //   amount: cartState?.price ?? 0,
      //   paidAmount: cartState?.discountPrice ?? 0,
      //   discount: (cartState?.price ?? 0) - (cartState?.discountPrice ?? 0),
      //   paymentMethod: selectedPaymentMethod,
      // };
      let paymentData = {};
      try {
        paymentData = paymentDataString ? JSON.parse(paymentDataString) : {};
      } catch (error) {
        console.error("Error parsing paymentData from localStorage:", error);
        paymentData = {};
      }
      const response = await callMiddleWare({
        method: "post",
        endpoint: "products/createOrder",
        data: paymentData,
      });

      if (!response?.error) {
        toast.success('Order placed successfully')
        setPayment(response?.results)
        console.log(response)
        persistor.purge();
        localStorage.clear();
        sessionStorage.clear();
        // Optional: Navigate to success page
        // navigate('/order-success', {
        //   state: { order: response?.results?.order }
        // });
      } else {
        throw new Error(response?.data?.message || "Order creation failed");
      }
    } catch (error) {
      console.error("Order creation failed:", error);

    } finally {
      setIsProcessing(false);
    }
  };
  useEffect(() => {
    createOrder()
  }, [])
  return (
    <>
      {/* <div className="payemntstatus padding">
  <div className="container py-md-5">
    <div className="row justify-content-center">
      <div className="col-md-6">
        <div className="payemntstatusmain">
          <img src="/assets/img/paymentdone.png" alt />
          <h2>Order Confirmed</h2>
          <p>Your order has been successfully confirmed, and our team is now preparing it with utmost care to ensure timely processing and delivery right to your doorstep</p>
          <div className="row mt-4 justify-content-center">
            <div className="col-md-auto">
              <Link to="/" className="authbtns1 px-5 w-auto successButton" onClick={()=>dispatch(setScreenState(''))}>CONTINUE SHOPPING</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div> */}
      <PaymentSuccess payment={payment}/>


    </>
  )
}

export default OrderConfirm
