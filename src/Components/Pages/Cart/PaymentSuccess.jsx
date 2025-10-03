import React from 'react'
import { Link } from 'react-router-dom'

const PaymentSuccess = () => {
  return (
    <>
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
                <div className="row mt-4 justify-content-center">
                  <div className="col-md-auto">
                    <Link to="/" className="authbtns1 px-5 w-auto successButton">
                      Proceed Now
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default PaymentSuccess
