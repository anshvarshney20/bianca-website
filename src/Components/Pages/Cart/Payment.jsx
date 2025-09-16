import React from 'react'
import Coupons from './Coupons'
import { useDispatch, useSelector } from 'react-redux'
import { setScreenState } from '../../app/serviceSlices/commonSlice'

const Payment = () => {
  const addressList = useSelector((state) => state?.commonSlice?.address?.addresses || [])
const dispatch = useDispatch()
  // find the default address
  const defaultAddress = Array.isArray(addressList)
    ? addressList.find((addr) => addr.isDefault)
    : null

  return (
    <div className="cartpage py-md-5 py-4">
      <div className="cart-container">
        <div className="row">
          <div className="col-md-7">
            {defaultAddress && (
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
                    <a className="authbtns2"    onClick={() => dispatch(setScreenState('Address'))}>
                      Change Address
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* Payment Tabs */}
            <div className="samedesignborder mb-3">
              <div className="loginform p-0">
                <h2>Choose Payment Mode</h2>
                <div className="payemntstabs">
                  <nav>
                    <div
                      className="nav nav-tabs border-0"
                      id="nav-tab"
                      role="tablist"
                    >
                      <button
                        className="nav-link active"
                        id="nav-home-tab"
                        data-bs-toggle="tab"
                        data-bs-target="#nav-home"
                        type="button"
                        role="tab"
                        aria-controls="nav-home"
                        aria-selected="true"
                      >
                        Credit/Debit Card
                      </button>
                      <button
                        className="nav-link"
                        id="nav-profile-tab"
                        data-bs-toggle="tab"
                        data-bs-target="#nav-profile"
                        type="button"
                        role="tab"
                        aria-controls="nav-profile"
                        aria-selected="false"
                      >
                        Paypal
                      </button>
                      <button
                        className="nav-link"
                        id="nav-contact-tab"
                        data-bs-toggle="tab"
                        data-bs-target="#nav-contact"
                        type="button"
                        role="tab"
                        aria-controls="nav-contact"
                        aria-selected="false"
                      >
                        Apple Pay
                      </button>
                    </div>
                  </nav>

                  <div className="tab-content" id="nav-tabContent">
                    {/* Credit/Debit Card */}
                    <div
                      className="tab-pane fade show active"
                      id="nav-home"
                      role="tabpanel"
                      aria-labelledby="nav-home-tab"
                    >
                      <div className="samedesignborder">
                        <form className="authform row" action="#">
                          <div className="col-md-12 form-group mb-3">
                            <div className="radiobtns payementradio">
                              <input
                                type="radio"
                                defaultChecked
                                className="d-none"
                                id="card"
                                name="payment"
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
                              />
                            </div>
                          </div>
                          <div className="col-md-7 form-group mb-3">
                            <div className="position-relative">
                              <input
                                type="text"
                                className="form-control px-3"
                                placeholder="Valid Thru(MM/YY)"
                              />
                            </div>
                          </div>
                          <div className="col-md-5 form-group mb-3">
                            <div className="position-relative">
                              <input
                                type="text"
                                className="form-control px-3"
                                placeholder="CVV"
                              />
                            </div>
                          </div>
                          <div className="col-md-12 form-group mb-3">
                            <a className="authbtns2" href="payement-done.html">
                              Proceed To Pay
                            </a>
                          </div>
                        </form>
                      </div>
                    </div>

                    {/* Paypal */}
                    <div
                      className="tab-pane fade"
                      id="nav-profile"
                      role="tabpanel"
                      aria-labelledby="nav-profile-tab"
                    >
                      Paypal content here...
                    </div>

                    {/* Apple Pay */}
                    <div
                      className="tab-pane fade"
                      id="nav-contact"
                      role="tabpanel"
                      aria-labelledby="nav-contact-tab"
                    >
                      Apple Pay content here...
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
  )
}

export default Payment
