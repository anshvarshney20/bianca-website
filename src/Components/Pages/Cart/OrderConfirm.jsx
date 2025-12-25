import React, { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { setScreenState } from '../../app/serviceSlices/commonSlice'
import { useDispatch, useSelector } from 'react-redux'
import { callMiddleWare } from '../../httpServices/webHttpServices'
import PaymentSuccess from './PaymentSuccess'
import toast from 'react-hot-toast'
import { persistor } from '../../app/store'
import { t } from "i18next";

const OrderConfirm = () => {
  const dispatch = useDispatch();
  const [payment, setPayment] = useState([])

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

  const defaultAddress = Array.isArray(addressList)
    ? addressList.find((addr) => addr.isDefault)
    : null;

  const addressId = defaultAddress?._id;

  const [orderDetails, setOrderDetails] = useState({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("card");
  const [error, setError] = useState("");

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

  const validateOrder = useCallback(() => {
    if (!addressId) {
      return t("Please select a delivery address");
    }

    if (!cartState?.products?.length) {
      return t("Your cart is empty");
    }

    if (cartState?.discountPrice <= 0) {
      return t("Invalid order amount");
    }

    return null;
  }, [addressId, cartState]);
  const paymentDataString = localStorage.getItem('paymentData')

  const createOrder = async () => {
    try {

      setIsProcessing(true);
      let paymentData = {};
      try {
        paymentData = paymentDataString ? JSON.parse(paymentDataString) : {};
      } catch (error) {
        console.error(t("Error parsing paymentData from localStorage:"), error);
        paymentData = {};
      }
      const response = await callMiddleWare({
        method: "post",
        endpoint: "products/createOrder",
        data: paymentData,
      });

      if (!response?.error) {
        toast.success(t('Order placed successfully'))
        setPayment(response?.results)
      } else {
        throw new Error(response?.data?.message || t("Order creation failed"));
      }
    } catch (error) {
      console.error(t("Order creation failed:"), error);

    } finally {
      setIsProcessing(false);
    }
  };
  useEffect(() => {
    createOrder()
  }, [])
  return (
    <>
      <PaymentSuccess payment={payment} />
    </>
  )
}

export default OrderConfirm