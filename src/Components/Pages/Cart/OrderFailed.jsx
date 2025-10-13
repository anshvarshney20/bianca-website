import React from 'react'
import { Link } from 'react-router-dom'

const OrderFailed = () => {
  return (
<>
  <div className="payemntstatus padding">
  <div className="container py-md-5">
    <div className="row justify-content-center">
      <div className="col-md-6">
        <div className="payemntstatusmain">
          <img src="/assets/img/paymentfailed.png" alt />
          <h2>Payment Failed</h2>
          <p>Payment failed! Unfortunately, we were unable to process your transaction. Please check your payment details or try another payment method.</p>
          <div className="row mt-4 justify-content-center">
            <div className="col-md-auto mb-md-0 mb-2">
              <button className="authbtns1 px-5 w-auto failureButton">RETRY PAYMENT</button>
            </div>
            <div className="col-md-auto">
              <button className="authbtns2 px-5 w-auto failureButton">BACK TO CART</button>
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

export default OrderFailed
