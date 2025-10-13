import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const PaymentSuccess = ({ payment }) => {
  const location = useLocation();

  // Parse query parameters
  const queryParams = new URLSearchParams(location.search);
  const type = queryParams.get('type'); // "web" or null
  const paymentId = queryParams.get('paymentId');
  const Id = queryParams.get('Id');

  // If type=web → show Order Confirmed
  if (type === 'web') {
    return (
      <div className="paymentstatus padding">
        <div className="container py-md-5">
          <div className="row justify-content-center">
            <div className="col-md-6">
              <div className="paymentstatusmain text-center">
                <img src="/assets/img/paymentdone.png" alt="Order Confirmed" />
                <h2>Order Confirmed</h2>
                <p>
                  Your order has been successfully confirmed! Our team is preparing it for dispatch.
                  You can track your order anytime from your dashboard.
                </p>

                {/* Optional details */}
                {payment?.token && (
                  <div className="text-muted small mt-2">
                    <strong>Order ID:</strong> {payment?.order?.orderId}
                    <br />
                    {/* <strong>Order ID:</strong> {Id} */}
                  </div>
                )}

                {
                  payment?.token && (
                    <div className="row mt-4 justify-content-center">
                      <div className="col-md-auto">
                        <Link to="/MyOrders" className="authbtns1 px-5 w-auto successButton">
                          View Orders
                        </Link>
                      </div>
                    </div>
                  )}

              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default view → Payment Success
  return (
    <div className="paymentstatus padding">
      <div className="container py-md-5">
        <div className="row justify-content-center">
          <div className="col-md-6">
            <div className="paymentstatusmain text-center">
              <img src="/assets/img/paymentdone.png" alt="Payment Success" />
              <h2>Payment Success</h2>
              <p>
                Your payment has been successfully confirmed, and our team is now preparing it with
                utmost care to ensure timely processing and delivery right to your doorstep.
              </p>

              {paymentId && (
                <div className="text-muted small mt-2">
                  <strong>Payment ID:</strong> {paymentId}
                </div>
              )}

              <div className="row mt-4 justify-content-center">
                <div className="col-md-auto">
                  <button className="authbtns1 px-5 w-auto successButton">
                    Proceed Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
