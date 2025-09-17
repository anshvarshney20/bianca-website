import React from 'react'
import { useSelector } from 'react-redux';
import Footer from '../../Common/HomeComponents/Footer';
import CartHeader from '../../Common/HomeComponents/CartHeader';
import CartProfile from './CartProfile';
import Address from './Address';
import Payment from './Payment';
import OrderConfirm from './OrderConfirm';

const Cart = () => {
  // FIX: read screenState from commonSlice (was returning the entire store)
  const { cartState, profile, isLoading, screenState } = useSelector((state) => ({
    cartState: state?.commonSlice?.cartState,
    profile: state?.commonSlice?.profile,
    isLoading: state?.commonSlice?.isLoading,
   screenState: state.commonSlice?.screenState || 'Cart', // <-- corrected
  }));

  // Normalize: handle either a string ('Cart') or an array like ['Cart', ...]

  console.log("screenState (raw):", screenState);

  return (
    <>
      <CartHeader />
      {screenState === "Cart" && <CartProfile />}
      {screenState === "Address" && <Address />}
      {screenState === "Payment" && <Payment />}
            {screenState === "Confirmation" && <OrderConfirm />}
                        {screenState === "Failed" && <OrderConfirm />}
      <Footer />
    </>
  );
}

export default Cart