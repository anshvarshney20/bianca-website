import React, { useState } from 'react';
import Coupons from './Coupons';
import { useDispatch, useSelector } from 'react-redux';
import { setScreenState } from '../../app/serviceSlices/commonSlice';
import { useNavigate } from 'react-router-dom';
import { callMiddleWare } from '../../httpServices/webHttpServices';

const Payment = () => {
  const addressList = useSelector((state) => state?.commonSlice?.address?.addresses || []);
  const cartState = useSelector((state) => state?.commonSlice?.cartState?.carts || {});
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Find the default address
  const defaultAddress = Array.isArray(addressList)
    ? addressList.find((addr) => addr.isDefault)
    : null;
  
  const { address, isLoading, giftCards } = useSelector((state) => ({
    address: state?.commonSlice?.address,
    isLoading: state?.commonSlice?.isLoading,
    giftCards: state?.commonSlice?.giftCards?.gifts,
  }));
  console.log(cartState)
  const [orderDetails, setOrderDetails] = useState({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('card');
  const [cardDetails, setCardDetails] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: ''
  });
  
  const addressId = address?.addresses?.find((i) => i.isDefault)?._id;

  // Mock API call function - replace with your actual implementation
  const callAdminAPI = async ({ method, endpoint, data }) => {
    // This is a mock implementation - replace with your actual API call
    console.log(`API Call: ${method} ${endpoint}`, data);
    return new Promise(resolve => setTimeout(() => {
      resolve({ 
        data: { error: false }, 
        results: { 
          order: { 
            id: 'ORD_' + Math.random().toString(36).substr(2, 9),
            status: 'pending',
            total: data.paidAmount
          } 
        } 
      });
    }, 1500));
  };

  const createOrder = async () => {
    try {
      setIsProcessing(true);
      console.log(cartState)
      const payload = {
        products: cartState?.products?.map((item) => ({
          productId: item?.productId?._id,
          variantId: item?.variantId?._id,
          vendorId: item?.productId?.userId?._id,
          quantity: item?.quantity,
          price: item?.variantId?.price,
          discountPrice: item?.variantId?.discountPrice,
          discountPercentage: item?.variantId?.discountPercentage,
          tax: item?.variantId?.tax,
          taxPrice: cartState?.taxPrice ?? 0,
          totalPrice: item?.variantId?.totalPrice,
        })),
        giftCardId: "",
        addressId: addressId,
        amount: cartState?.price,
        paidAmount: cartState?.discountPrice,
        discount: cartState?.price - cartState?.discountPrice,
        // paymentMethod: selectedPaymentMethod
      };

      const response = await callMiddleWare({
        method: "post",
        endpoint: "products/createOrder",
        data: payload,
      });
      
      if (!response?.data?.error) {
        dispatch(setScreenState('Confirmation'));
        setOrderDetails(response?.results?.order);
        // Navigate to success page after order creation
        // navigate('/order-success', { state: { order: response?.results?.order } });
      }
    } catch (error) {
      console.log("Order creation failed:", error?.message);
      alert("Order creation failed. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCardInputChange = (e) => {
    const { name, value } = e.target;
    setCardDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    createOrder();
  };

  return (
    <div className="cartpage py-md-5 py-4">
      <div className="cart-container">
        <div className="row">
          <div className="col-md-7">
            {defaultAddress ? (
              <div className="samedesignborder mb-3 adreestselected">
                <div className="row align-items-center">
                  <div className="col">
                    <div className="deliverto">
                      Deliver to: <span>{defaultAddress.name}</span>
                    </div>
                    <div className="delivertoaddress">
                      {defaultAddress.address}, {defaultAddress.city},{' '}
                      {defaultAddress.zipCode}
                    </div>
                  </div>
                  <div className="col-md-auto mt-md-0 mt-3">
                    <button 
                      className="authbtns2" 
                      onClick={() => dispatch(setScreenState('Address'))}
                    >
                      Change Address
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="samedesignborder mb-3">
                <div className="p-3 text-center">
                  <p>No delivery address selected</p>
                  <button 
                    className="authbtns2" 
                    onClick={() => dispatch(setScreenState('Address'))}
                  >
                    Add Address
                  </button>
                </div>
              </div>
            )}

            {/* Payment Tabs */}
            <div className="samedesignborder mb-3">
              <div className="loginform p-0">
                <h2>Choose Payment Mode</h2>
                <div className="payemntstabs">
                  <nav>
                    <div className="nav nav-tabs border-0" id="nav-tab" role="tablist">
                      <button
                        className={`nav-link ${selectedPaymentMethod === 'card' ? 'active' : ''}`}
                        onClick={() => setSelectedPaymentMethod('card')}
                      >
                        Credit/Debit Card
                      </button>
                      <button
                        className={`nav-link ${selectedPaymentMethod === 'paypal' ? 'active' : ''}`}
                        onClick={() => setSelectedPaymentMethod('paypal')}
                      >
                        Paypal
                      </button>
                      <button
                        className={`nav-link ${selectedPaymentMethod === 'apple' ? 'active' : ''}`}
                        onClick={() => setSelectedPaymentMethod('apple')}
                      >
                        Apple Pay
                      </button>
                    </div>
                  </nav>

                  <div className="tab-content mt-3" id="nav-tabContent">
                    {/* Credit/Debit Card */}
                    {selectedPaymentMethod === 'card' && (
                      <div>
                        <div className="samedesignborder">
                          <form className="authform row" onSubmit={handlePaymentSubmit}>
                            <div className="col-md-12 form-group mb-3">
                              <div className="radiobtns payementradio">
                                <input
                                  type="radio"
                                  checked
                                  className="d-none"
                                  id="card"
                                  name="payment"
                                  onChange={() => setSelectedPaymentMethod('card')}
                                />
                                <label htmlFor="card">Credit/Debit Card</label>
                              </div>
                            </div>
                            <div className="col-md-12 form-group mb-3">
                              <div className="position-relative">
                                <input
                                  type="text"
                                  className="form-control px-3"
                                  placeholder="Card Number"
                                  name="number"
                                  value={cardDetails.number}
                                  onChange={handleCardInputChange}
                                  required
                                />
                                <img
                                  className="visaicon"
                                  src="assets/img/visa.png"
                                  alt="visa"
                                />
                              </div>
                            </div>
                            <div className="col-md-12 form-group mb-3">
                              <div className="position-relative">
                                <input
                                  type="text"
                                  className="form-control px-3"
                                  placeholder="Name on Card"
                                  name="name"
                                  value={cardDetails.name}
                                  onChange={handleCardInputChange}
                                  required
                                />
                              </div>
                            </div>
                            <div className="col-md-7 form-group mb-3">
                              <div className="position-relative">
                                <input
                                  type="text"
                                  className="form-control px-3"
                                  placeholder="Valid Thru(MM/YY)"
                                  name="expiry"
                                  value={cardDetails.expiry}
                                  onChange={handleCardInputChange}
                                  required
                                />
                              </div>
                            </div>
                            <div className="col-md-5 form-group mb-3">
                              <div className="position-relative">
                                <input
                                  type="text"
                                  className="form-control px-3"
                                  placeholder="CVV"
                                  name="cvv"
                                  value={cardDetails.cvv}
                                  onChange={handleCardInputChange}
                                  required
                                />
                              </div>
                            </div>
                            <div className="col-md-12 form-group mb-3">
                              <button 
                                type="submit" 
                                className="authbtns2 w-100"
                                disabled={isProcessing}
                              >
                                {isProcessing ? 'Processing...' : 'Proceed To Pay'}
                              </button>
                            </div>
                          </form>
                        </div>
                      </div>
                    )}

                    {/* Paypal */}
                    {selectedPaymentMethod === 'paypal' && (
                      <div>
                        <div className="p-4 text-center">
                          <p>You will be redirected to PayPal to complete your payment</p>
                          <button 
                            className="authbtns2"
                            onClick={createOrder}
                            disabled={isProcessing}
                          >
                            {isProcessing ? 'Processing...' : 'Pay with PayPal'}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Apple Pay */}
                    {selectedPaymentMethod === 'apple' && (
                      <div>
                        <div className="p-4 text-center">
                          <p>You will be redirected to Apple Pay to complete your payment</p>
                          <button 
                            className="authbtns2"
                            onClick={createOrder}
                            disabled={isProcessing}
                          >
                            {isProcessing ? 'Processing...' : 'Pay with Apple Pay'}
                          </button>
                        </div>
                      </div>
                    )}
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